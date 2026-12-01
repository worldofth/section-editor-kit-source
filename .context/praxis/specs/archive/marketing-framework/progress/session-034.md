# Session 034 — Full-Spec Review Documentation

**Date**: 2026-07-23  
**Task**: mf-review-full (Full-spec review, Phase 999)  
**Outcome**: PASSED (REQUEST_CHANGES remediation successfully applied)

## Summary

The full-spec review examined the marketing-framework spec for closure readiness across all eight phases, five canonical appendices (Dual-Write Sweep, Framework Schema Self-Consistency, Acceptance-Criteria Re-Affirmation, Portability Residue, and Assumption Validation Log Closure). The review recommendation was REQUEST_CHANGES for a tightly-scoped, mechanical review-fix pass to address one low-severity code finding (init-subject frontmatter) and reconcile a lesson governance metadata edit. The review-fix step successfully applied both items. The spec is now ready for closure: the phase boundary is crossed, the human-decision verdicts are affirmed across all three gates, and the framework is cleared for `mf-final` to archive and complete.

## Review Verdict and Scope

The full-spec review recommendation was **REQUEST_CHANGES** based on a comprehensive closure audit across all load-bearing dimensions:

- **Appendix A (Dual-Write Sweep, phases 1–8)**: All eight canonical `reviews/phase-{N}-review.md` files present — **PASS (8/8)**.
- **Appendix B (Framework Schema Self-Consistency)**: Five sub-checks all PASS — registry shape correct (17 frameworks across six categories at counts 5/4/1/4/1/2 with two repeatables), six-key session-artefact appendix byte-identical across init template, runner artefact-close schema, and consumer routes, cycle.yaml and kpis.yaml parity verified across all touchpoints, zero-branching runner confirmed via grep (no `if category`, `if framework`, `switch` conditionals), living-document schema parity verified across all formats.
- **Appendix C (Acceptance Criteria Re-Affirmation)**: All ten ACs (AC1–AC10) re-affirm as **MET** with zero DRIFTED verdicts.
- **Appendix D (Portability Residue)**: Zero project-identifier matches (wp-component-editor, -sek-, sek.dev), zero in-flight markers (TODO/FIXME/XXX) in `.frameworks/marketing/` and dispatch SKILL — **PASS (zero leaks)**.
- **Appendix E (Assumption Validation Log Closure)**: A1 (instance grammar), A2 (17 workshops), A5 (pull-based temporal), A6 (cycle-subtree granularity), and A7 (hard/soft gate posture) all Confirmed with specific scenario citations; A3 and A4 remain Pending by design as scheduled first-cycle reality tests.

No BLOCK condition is present. No phase review is missing, no AC is UNMET, no schema drift exists, no runner branching is present, and no portability residue leaked. The single code finding is cosmetic (L1 — frontmatter inconsistency on init-subject); two housekeeping items (lesson weight reconciliation, template note evaluation) were routed here from Phase 8. REQUEST_CHANGES scope is three edits: add init-subject frontmatter fields, reconcile lesson weight from 4→5, and disposition two template notes as no-change (already covered by existing codifications).

## Human Decisions (All Three Gates)

### Decision 1 — Code Findings: REQUEST_CHANGES (scoped to L1)

The human approved remediation for exactly one code finding:

- **L1 — `init-subject` frontmatter drift** (`.frameworks/marketing/routes/init-subject/SKILL.md`, lines 1–4). Add three fields to match sibling argument-taking routes: `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet`. Do NOT add `effort` (reserved for opus/max routes). Functional impact is nil; consistency/discoverability only.

All closure verdicts were accepted as-is (no edits required): Appendix A (8/8 PASS), Appendix B (all five sub-checks PASS), Appendix C (all 10 MET, zero DRIFTED), Appendix D (zero leaks), and Appendix E (AVL disposition affirmed with A3/A4 explicitly NOT flagged as a gap — they remain Pending as deferred-by-design first-cycle reality tests).

### Decision 2 — Lessons: APPROVE (with inline remediation)

The human approved lesson governance with one required metadata edit to reconcile a weight drift discovered during Phase 8:

- Edit `.context/praxis/lessons/out-of-scope-validation.md`: change `## Weight: 4 (core)` to `## Weight: 5 (core)`. This reconciles the detail file with the canonical `lessons/index.yaml` anchor (which carries `weight: 5`). The index itself is not changed.

No new lessons, no merges, no deprecations, and no summary rewrites.

### Decision 3 — Template Catalogue: APPROVE (no template edits)

The human approved the template catalogue assessment with no required edits. Two items routed here from Phase 8 (an `ls`→`eza` mtime note and a "Read spec.md before first AVL Edit" convention note) were dispositioned as no-change: both are already covered by existing template codifications (`prompt-markdown-only.md` carries the `stat --format='%y %n'` mtime guidance; `documentation/standard.md` carries the `git diff -- spec.md` post-audit verification). The three Section 3 recommendations in the review report (evaluator grep-hazards checklist consolidation, `current_phase` phase-advance robustness, explicit non-gated-conversational-route generator branch) are recorded as future-work suggestions for later specs, not blockers for this closure.

## Review-Fix Remediation Applied

The review-fix step successfully applied both required edits:

1. **`.frameworks/marketing/routes/init-subject/SKILL.md` (lines 4–6)**: Added the three missing frontmatter fields — `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` — to match the ten sibling argument-taking routes. The route now carries the canonical frontmatter set for a lightweight bootstrap route. Parity with `new-cycle` and `check` confirmed (all carry exactly `name, description, argument-hint, user-invocable, model`; none carry `effort`).

2. **`.context/praxis/lessons/out-of-scope-validation.md` (line 3)**: Changed the weight declaration from `## Weight: 4 (core)` to `## Weight: 5 (core)`, reconciling the detail file with the canonical `lessons/index.yaml` anchor. Index entry unchanged.

No template files were edited. No schema surface was touched. No runner body was modified. No Acceptance Criterion was changed. Scope containment verified: only the two named files changed (plus task-folder bookkeeping and progress records).

## Appendix C — Acceptance-Criteria Closure Table

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | init scaffolds + idempotence refusal; no subject arg; reads no discovery state | init SKILL Steps 1–4, Boundaries | **MET** |
| AC2 | init-subject + per-subject foundation refusal in every subject-scoped route | init-subject Gate 2; foundation refusal present in all 7 subject-scoped routes | **MET** |
| AC3 | orchestrator single-response 4-element / zero-write / overdue-outranks | marketing SKILL Four-Element Contract + read ceiling; Scenario (a) | **MET** |
| AC4 | runner singular-vs-repeatable arg contract; per-instance re-entry; six-key appendix; narrow commit | marketing-framework Branches 5/6, Element 1/3/4; Appendix B.2; Scenario (d) | **MET** |
| AC5 | log single-exchange; monthly/quarterly review pre-fill + closes log | log Element 1/2; review Element 1–6; Scenarios (a)(b) | **MET** |
| AC6 | capacity push-back with named arithmetic; input-based cycle-one objectives | capacity-envelope.md cost table + push-back move; Scenario (c) | **MET** |
| AC7 | new-cycle id-derivation, at-most-one-active, pre-seed | new-cycle derivation table, Gate 4, Rollover; Scenario (e) | **MET** |
| AC8 | synthesise-plan ~2-page plan with walkable provenance | synthesise-plan Element 1/3, plan.md template (File 13) | **MET** |
| AC9 | all structural audits pass | Appendix B (all five PASS); 11 Boundaries + 11 NOT-Do; hyphenated keys; README registration | **MET** |
| AC10 | five behavioural scenarios pass reconciled across three layers | mf-8-review APPROVE + validation-evidence.md (5/5 PASS) | **MET** |

## Appendix E — Assumption Validation Log Closure Disposition

The full-spec review affirmed the closure disposition for the Assumption Validation Log (rows A1–A7). This table will form the source text for the `## Closure Disposition` section that `mf-final` writes into `spec.md`:

| ID | Assumption | Status | Citation/Grounding |
|---|---|---|---|
| A1 | `--` instance grammar parses cleanly in orchestrator completeness model and re-entry globs | **Confirmed** | Phase 4 review (two-surface grammar walk + four seam tests); Phase 8 reinforcement: Scenario (d) observation #1 (live per-instance glob `channel-plan--email-v*.md` matched only the email instance) and Scenario (a) observation #6 (completeness model parsed instanced filenames and presented repeatables "open for further instances"). |
| A2 | 17 workshop definitions is right-sized for solo scale | **Confirmed** | Phase 3 review (17-definition solo-sequence walk + Tactics-boundary test). First-cycle watch-item: content-system quartet (`repurposing-engine` + `production-workflow`) flagged as potential merge candidate. |
| A3 | One shared question corpus per repeatable workshop works across instances | **Pending, deferred-by-design** | Cannot validate without SEK's first real cycle. Scheduled as first-cycle reality test in `## Review Triggers`. Not a gap. |
| A4 | Commit-per-living-document-interaction acceptable noise | **Pending, deferred-by-design** | Cannot validate without lived commit-noise acceptability across a real month. Scheduled as first-cycle reality test. Not a gap. |
| A5 | Pull-based temporal awareness suffices until v2 | **Confirmed** | Phase 8, Scenario (a) observation #2: overdue detection computed purely at invocation time via period-string filename comparison against `cycle.yaml` cadences + grace-days (2026-04-30 + 7 = 2026-05-07 < pinned date 2026-05-20), with no daemon, no cron, no mtime dependence. |
| A6 | Cycle subtree granularity (plan/calendar/logs/reviews cycle-scoped, check subject-scoped, corpus framework-scoped) is the right cut | **Confirmed** | Phase 8, Scenario (a) observations #2 and #6: plan artefacts, logs, calendar, and reviews resolved cleanly under `cycles/2026/` while registry and corpora stayed cycle-agnostic; Scenario (e) observation #3: quarterly review's `## Decisions` fed next cycle's pre-seed with `check/` staying subject-scoped throughout rollover. |
| A7 | Hard-gate on discovery foundation, soft-gate on brand artefacts is the right consumption posture | **Confirmed (hard-gate behaviourally demonstrated; soft-gate structural)** | Phase 8, Scenario (a) negative sub-case: hard discovery-gate refusal fires before any gate; Scenario (c): `capacity-envelope`'s `foundation-section: Brand purpose` hard gate passed; Scenario (d): `channel-plan`'s hard `foundation-section: Audience` gate passed. Soft-gate half (warn-and-degrade path) confirmed structurally via `## Consumes` declarations only — no scenario drove a full degraded-session run. This row carries the qualification and does not overstate it. First-cycle watch-item: drive a soft-gate degrade-gracefully session to completion in SEK's first cycle. |

## Assumption Validation Log Audit

The `## Assumption Validation Log` section is present in `spec.md` (rows A1–A7 confirmed). The full-spec review re-affirmed the closure disposition as follows:

- **A1, A2, A5, A6, A7 Confirmed**: Each row carries specific behavioural or structural evidence from Phase 8 validation or earlier phase reviews. A7 is explicitly scope-noted (hard-gate behaviourally demonstrated, soft-gate structural only — no degraded-session scenario was run).
- **A3, A4 Pending by design**: Both rows remain Pending as scheduled first-cycle reality tests, deferred to SEK's first real cycle per the spec's `## Review Triggers`. These are NOT gaps and NOT REQUEST_CHANGES triggers — they are deliberately un-closed rows, recorded as such. The A2 content-system-quartet merge and the A7 soft-gate gap are carried forward as named first-cycle watch-items for the closure disposition.

No AVL rows were edited by this documentation step. All row statuses remain as set by prior phase reviews (mf-4-review for A1, mf-3-review for A2, mf-8-review for A5/A6/A7). The closure disposition affirms this state as correct and honest.

## Diagram Evaluation

Skipped — the marketing-framework spec authored no diagrams. The `diagrams: []` array in `tasks/index.yaml` is empty and remains unchanged. Nothing affected.

## Top-Level Index Updates

Based on the task status intent (passed) and the review-fix remediation (successful):

- **current_phase**: Advanced from `8` to `999`. This is the first Phase 999 task; the phase boundary is crossed when the full-spec review passes. This documentation step is responsible for this advance.
- **next_task**: Set to `mf-final`. This is the only remaining pending task (depends on `mf-review-full` which has now passed). `mf-final` will advance the spec from `active.yaml` to `completed.yaml`, archive the folder, and write the `## Closure Disposition` section into `spec.md` from Appendix E.

## Commit Message

```
[mf-review-full]: chore - Full-spec review passed, record session-034

Apply the full-spec review's closure verdict (REQUEST_CHANGES remediation
successful). The review affirmed all five appendices (Dual-Write Sweep,
Framework Schema Self-Consistency, AC Closure, Portability Residue, and
AVL Disposition) with zero BLOCK conditions. Review-fix applied L1 code
finding (init-subject frontmatter parity) and lesson weight reconciliation
(4→5). Current phase advanced from 8 to 999; next task is mf-final.

Co-Authored-By: {orchestrator will substitute}
```

## Process Reflection

See `handoffs/process-reflection-documentation.md` for tool-use patterns and friction observations.

## Closure Readiness Summary

The marketing-framework spec is now ready for final closure:

- All eight phase reviews are present and accounted for
- All code findings across all phases have been remediated
- All lesson recommendations have been reconciled
- The framework's six canonical schemas hold byte-parity across all producer/consumer touchpoints
- The shared runner carries zero conditional branching
- The portable `.frameworks/marketing/` tree leaks no project or subject identifier
- All ten Acceptance Criteria re-affirm as MET
- The Assumption Validation Log closes honestly with A3/A4 legitimately Pending as deferred-by-design first-cycle tests
- Zero open coordination notes
- Zero BLOCK conditions

The next and final step (`mf-final`) will complete the spec closure by archiving the task folder and recording the closure disposition in `spec.md`. The framework is ready for use by SEK's first cycle.
