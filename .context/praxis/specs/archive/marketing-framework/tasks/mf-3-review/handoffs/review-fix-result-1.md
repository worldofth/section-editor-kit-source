# Review Fix: Phase 3 (marketing-framework, mf-3-review)

Scope honoured verbatim from the human-decision handoff (`handoffs/human-decision-result-1.md`). All three approved items landed in this one dispatch:
- **Decision 1 (code findings): REQUEST_CHANGES — M1 only.** Fixed now as review-fix scope (not routed to a follow-up task), using the granted edit authority over the Phase-1 category file.
- **Decision 2 (lessons): approve.** L1 summary sharpening applied as written.
- **Decision 3 (template catalogue): approve.** T1 coordination-note carry-forward register implemented as written; T2 is confirmation-only (no action).

No findings were re-presented, no scope expanded or shrunk, no human re-ask. The ratified A2 disposition (`A2 → Confirmed`) is NOT written here — it routes to the downstream documentation step's spec.md AVL write per the human-decision handoff, and this pipeline's documentation step (haiku) owns it. No ambiguity or review-report contradiction surfaced.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `measurement.md` line 7 ordinal contradiction — the `kpis.yaml`-reading framework is described as the "second framework" while line 13 says setup "runs first" | Medium | Fixed | Rewrote line 7 to name `measurement-setup` as Measurement's **first** framework and the `kpis.yaml` reader, resolving the internal contradiction with line 13 and aligning the category map with the Phase-3 definition set. |

### M1 fix detail

`.frameworks/marketing/templates/categories/measurement.md` line 7 was changed from:

> "Measurement's **second** framework reads `kpis.yaml` …"

to:

> "Measurement's **first** framework, `measurement-setup`, reads `kpis.yaml` …"

The rest of the sentence (KPI-workshop provenance, reference-never-redefine posture, RACE-vocabulary framing) is unchanged. The fix is at the side that diverged from the canonical source: the Phase-3 definitions pin `measurement-setup` (registry-first, 6a) as the `kpis.yaml` reader, while `reporting-rhythm` (6b) consumes only `foundation-section: Brand purpose`. The category file is now internally consistent (line 7 "first framework" ⇄ line 13 "setup runs first") and consistent with the definition set.

**Verification greps (finding-cited re-checks):**
- `rg -n 'first framework|second framework|runs first|kpis.yaml' measurement.md` → line 7 now reads "first framework … reads `kpis.yaml`"; line 13 reads "setup runs first". No "second framework" claim remains. Internally consistent.
- `rg -n 'kpis.yaml' measurement-setup.md reporting-rhythm.md` → `measurement-setup.md` line 5 confirms "it reads `kpis.yaml`, never redefines a KPI id"; `reporting-rhythm.md` returns **0 hits** (never mentions `kpis.yaml`). The fix names the correct reader.

## Deferred Findings

None. M1 was the only in-scope code finding and it was fixed. No Critical/High/new-Low findings existed (per the review report and Decision 1). The standing L1 from mf-2-review (`conversion-hub` no-hard-gate) is carried Phase-4-runner context, explicitly not a Phase-3 finding and out of scope here.

## Lesson Changes Applied

**L1 — summary sharpening on `cross-category-schema-parity-via-predecessor-read` (weight 4, unchanged).**
Applied the "latest predecessor *iteration* wins (not just latest predecessor *task*)" nuance the review flagged as optional and the human approved as written.

- `lessons/index.yaml` (line 159): appended a **Latest-iteration extension** clause to the `summary` field — "when a predecessor task itself iterated, read its latest PASSING iteration's handoff, not iteration-1 … (mf-3-2 read mf-3-1's iteration-2 handoff and caught a stale 6→5 lens-count fold that iteration-1 would have carried)." The existing text and the two-predecessor extension clause are preserved; the sharpening is additive.
- `lessons/cross-category-schema-parity-via-predecessor-read.md`: added a **Latest-iteration extension** paragraph after the weight-3 validation paragraph, keeping the detail file coherent with the sharpened index summary — records the mf-3-2/mf-3-1 iteration-2 demonstration, the stale-6-lens-count failure mode avoided, and the operational rule (identify the predecessor's latest passing iteration explicitly; corroborate against the live deliverable when `failure_count > 0`).

No new lessons, no weight changes, no deprecations/merges (per Decision 2). `total_lessons` unchanged — no lesson added or removed, only an existing entry sharpened. Two-step discipline observed: index and detail file both edited, in coherence.

## Template Catalogue Changes Applied

**T1 — Coordination-Note Carry-Forward Register (Section 3 Recommendation 1, priority low; human-approved as written).**
Implemented the register so a legitimately-deferred out-of-scope finding (a cross-file drift a task cannot fix within its edit boundaries) cannot be silently lost across phases. The register has a write side (documentation templates) and a read side (phase-review context loading), joined by a greppable `COORDINATION-NOTE (open):` marker.

Write side — both documentation templates:
- `templates/documentation/standard.md`: new **Step 3d — Coordination-Note Carry-Forward Register (Conditional)** after Step 3c. Skips unless the generator/evaluator handoff records a finding deferred as out-of-scope; otherwise records each as a named, greppable `COORDINATION-NOTE (open): [<task-id>] <target> — <drift> (deferred: <reason>)` line under a `### Coordination Notes` heading in the progress session (not only free prose) and surfaces it in the documentation-result handoff. Explicitly distinguishes a coordination note (what a downstream step *must still do*) from a deviation (what this task *did* differently), and forbids inventing a closure.
- `templates/documentation/deviation.md`: parallel **Step 3b — Coordination-Note Carry-Forward Register (Conditional)** after Step 3a, with the same marker format and a note that a single task can carry both a deviation (Step 4) and a coordination note.

Both write-side steps carry the mf-3-1 `measurement.md` origin story so the discipline is grounded. *(Rationale for placing on both documentation variants rather than only `deviation.md`, which Recommendation 1 named: a deferred out-of-scope finding can arise in a clean, non-deviating task too — restricting the register to the deviation variant would leave a hole exactly where the "silently lost" failure mode bites. This completes the single approved deliverable faithfully; it does not add a second one.)*

Read side — phase-review template:
- `templates/review/phase-review.md`: new **Context Loading Procedure step 9 — Open coordination-note sweep**. Greps `COORDINATION-NOTE \(open\)` across `progress/` and `tasks/`, and requires every open note to be dispositioned to closure via exactly one of: (a) resolved-in-phase (confirm in diff, record closure, flip token to `(closed: phase-N-review)` in the source session); (b) route as a Section 1 finding (the landing review-fix flips the token) — the `measurement.md`→M1 path as the worked precedent; (c) re-carry explicitly if the resolving surface belongs to a not-yet-run phase. Leaving an open note un-dispositioned is itself a flagged process gap.

Composition diagram sync (`templates/composition-diagram.md`):
- Added a **Coordination-Note Carry-Forward Register** paragraph under the documentation-template section (immediately before the deviation meta-counter note), naming `documentation/standard.md` Step 3d and `documentation/deviation.md` Step 3b, the marker convention, and the mf-3-1 origin — matching the style of the sibling Step 3a/3b/3c catalogue notes.
- Added an **Open coordination-note sweep** sentence to the `review/phase-review.md` catalogue entry describing the new Context Loading step and the disposition-to-closure requirement.

No template files were added, removed, or renamed, and no template's task-shape applicability changed, so no H3 subsection or Template Reference list entry was added — the changes are new conditional sub-steps *within* existing templates, documented in-place per the pattern already used for Steps 3a/3b/3c and the appendix worked examples. The composition-diagram Template Reference list and per-category subsections still agree on the template set (unchanged).

**T2 — confirmation only (no action).** The two-appendix Schema-Parity + Lens-Reconciliation review pattern was successfully reused/extended in the Phase-3 review; Recommendation 2 requested no catalogue change. Nothing applied.

## Validation

No product validation gates apply — this is a markdown/YAML-only change (`validations: []` phase; the review recorded type-check/lint/test/build as N/A). The applicable re-checks all pass:
- **M1 consistency** (finding-cited greps): line 7 now names `measurement-setup` as the first framework / `kpis.yaml` reader; no "second framework" claim remains; `reporting-rhythm.md` has 0 `kpis.yaml` hits; `measurement-setup.md` confirms it reads `kpis.yaml`. Internally and cross-file consistent.
- **Lessons YAML validity**: `lessons/index.yaml` parses cleanly (`yaml.safe_load` OK, 71 lesson entries). Sharpened summary present at line 159; detail-file extension present.
- **Marker convention consistency**: `COORDINATION-NOTE (open)` appears identically across the two documentation templates + the phase-review sweep step (5 literal prose uses; the 5 escaped `\(open\)` occurrences are the grep-pattern references in the read-side instructions and catalogue notes — intentional).
- **Composition-diagram integrity**: no template-file add/remove/rename; Template Reference list unchanged and still agrees with per-category subsections.

No re-review is required for this remediation. The M1 fix is a single-line ordinal correction to a Phase-1 category file (the Phase-3 deliverable was already correct and is untouched); the lesson and template changes are metadata/prompt improvements for future phases. The Phase-3 APPROVE verdict stands unchanged.

## Intended Wave Commit Message (orchestrator owns the commit)

```
[mf-3-review]: review - Fix M1 measurement.md ordinal + apply L1 lesson sharpening & T1 coordination-note register

M1: reword measurement.md line 7 to name measurement-setup (Measurement's
first framework) as the kpis.yaml reader, resolving the ordinal
contradiction with line 13 and aligning the Phase-1 category map with the
Phase-3 definition set (edit authority granted by the human-decision gate).

L1: sharpen cross-category-schema-parity-via-predecessor-read with the
"latest predecessor iteration wins" nuance (index summary + detail file),
recording the mf-3-2/mf-3-1 iteration-2 stale-6-lens-count avoidance.

T1: implement the coordination-note carry-forward register — write side in
documentation/standard.md (Step 3d) and documentation/deviation.md (Step 3b)
via a greppable COORDINATION-NOTE (open): marker, read side in
review/phase-review.md (Context Loading step 9 open-note sweep); sync
composition-diagram.md. T2 confirmation-only, no change.

A2 -> Confirmed ratification routes to the documentation step's spec.md AVL
write, not here.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

## Files Changed

- `.frameworks/marketing/templates/categories/measurement.md` — M1: line-7 ordinal fix (Phase-1 category file, edit authority granted)
- `.context/praxis/lessons/index.yaml` — L1: sharpened `cross-category-schema-parity-via-predecessor-read` summary (latest-iteration clause)
- `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` — L1: latest-iteration extension paragraph (detail-file coherence)
- `.context/praxis/templates/documentation/standard.md` — T1: new Step 3d (register write side)
- `.context/praxis/templates/documentation/deviation.md` — T1: new Step 3b (register write side)
- `.context/praxis/templates/review/phase-review.md` — T1: new Context Loading step 9 (register read side / open-note sweep)
- `.context/praxis/templates/composition-diagram.md` — T1: catalogue sync (documentation + phase-review register notes)
