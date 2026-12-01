# Session 003: Phase 1 review with REQUEST_CHANGES remediation

**Date**: 2026-09-17  
**Task**: dvr-1-review (Phase 1 review)  
**Type**: review-fix  
**Status**: passed

## Summary

Phase 1 review completed with a recommendation of APPROVE. The review identified two Low-severity findings and three template catalogue recommendations. The human's decision gate approved remediation of both Low findings and all three template recommendations, triggering a review-fix step that successfully applied all five scoped items. All conformance checks re-passed after remediation. Phase 1 closes clean; Phase 2 dispatch is unblocked.

## Review Findings

The Phase 1 review of dvr-1-1 (author voice-rulebook.md) and dvr-1-2 (wire voice.yaml + rulebook into three praxis templates) produced findings by severity:

- **Critical**: None
- **High**: None  
- **Medium**: None
- **Low**: Two findings, both approved for remediation in the human-decision gate

**L1 — Citation-mode overload in `templates/generator/skill-implementation.md:71`**

The standing-note paragraph cited `voice.yaml` as a "stable canonical anchor (per `context-references-conventions.md`)" to justify a Mode-B live runtime-read entry. The citation's Mode-A phrase (canonical anchor / selection trigger) misrepresented the rationale; the live file drifts, so the live copy must always win over any snapshot. Fixed by re-wording the parenthetical to cite the Mode-B rationale directly.

**L2 — Provenance over-claim in `system/voice-rulebook.md:27`**

The provenance caption claimed all eight hard rules were "Confirmed against `voice.yaml`'s `punctuation` and `grammar` keys", but only H1–H5 derive from those keys. H6/H7 trace to the typography corpus; H8 restates the terminology bank. Fixed by scoping the caption to clarify the source of each rule subset.

## Human Decisions

The human reviewed the Phase 1 review report across three sequential gates:

**Decision 1 — Code findings**: REQUEST_CHANGES (fix all)

Both Low findings were approved for remediation. The human's scoping was precise: L1 should cite Mode-B rationale (live-read entries drift); L2 should scope the caption to enumerate which rules come from which source.

**Decision 2 — Lessons**: APPROVE (accept as-is)

No new lessons recommended. The review's Suggested Actions correctly noted that `spec-assumption-verification`, `handoff-runtime-read`, and `enumerate-then-reconcile-for-completeness-contracts` were all genuinely applied and working as prescribed. No weight adjustments, summary rewrites, or merges warranted.

**Decision 3 — Template catalogue**: APPROVE all three recommendations

- **Recommendation 1 (medium)**: Add an authoring note to `templates/evaluator/prompt-markdown-only.md` and `templates/generator/product-docs-content.md` documenting the em-dash glyph-vs-codepoint trap. When a rule/discipline text must *name* the em dash, it must reference it by codepoint (U+2014) or as a backticked mention, never as a live glyph, or the self-conformance grep will flag the rule text itself.

- **Recommendation 2 (low)**: Add a note to the "How to Work" section of `templates/evaluator/prompt-markdown-only.md` prescribing `git diff <file>` over full paginated Read for known edits to oversized templates (past ~25k tokens), citing `skill-implementation.md` and `prompt-markdown-only.md` as examples.

- **Recommendation 3 (low)**: Add a cross-reference to `templates/generator/skill-implementation.md` noting that this template is the base for net-new brand `system/`-tier prose digests and surgical edits to live framework sources (not only SKILL/agent authoring), so stripping the frontmatter/dispatch mechanics is an expected adaptation.

## Remediation Applied

The review-fix step applied all five scoped items (L1, L2, Rec 1, Rec 2, Rec 3) without re-asking the human. Each change was a single-line or single-paragraph edit; no code behavioural changes.

**L1 fix**: `templates/generator/skill-implementation.md:73`

Re-worded the Mode-A phrase "stable canonical anchor (per `context-references-conventions.md`)" to the Mode-B rationale: "`voice.yaml` (and the rulebook) are carried as Mode-B runtime-read entries because they drift and the live copy must win over any snapshot".

**L2 fix**: `system/voice-rulebook.md:27`

Scoped the provenance caption from "all eight hard rules are Confirmed against `voice.yaml`'s `punctuation` and `grammar` keys" to "H1-H5 confirmed against `voice.yaml`'s `punctuation`/`grammar` keys; H6-H8 drawn from the typography corpus and the terminology bank."

**Recommendation 1 fixes**: `templates/evaluator/prompt-markdown-only.md:414` (primary) and `templates/generator/product-docs-content.md:52` (secondary)

Added identical one-sentence authoring notes to both files: "Authoring note: any rule or discipline text that must *name* the em dash (or any banned glyph) must reference it by codepoint (U+2014) or as a backticked mention, never a live glyph, or the self-conformance grep flags the rule text itself."

**Recommendation 2 fix**: `templates/evaluator/prompt-markdown-only.md:81`

Added a new "Verifying a Known Edit to an Oversized Template" subsection under "How to Work" prescribing the git-diff-over-full-Read pattern for templates past the ~25k-token single-Read cap.

**Recommendation 3 fix**: `templates/generator/skill-implementation.md:65`

Added a scope note after the section-opening paragraph: "Scope note: this template is the base for more than SKILL/agent authoring — also net-new brand `system/`-tier prose digests and surgical edits to live framework sources — so stripping the frontmatter/dispatch mechanics is an expected adaptation, not a mismatch to flag."

## Deferrals

None. All five scoped items were applied.

## Follow-on Tasks

None. The review-fix step applied all decisions without deferral.

## Lessons Applied

None. Decision 2 approved the lesson recommendations as-is (no new lessons, no weight/summary changes). The review-fix step applied only the code and template fixes, not new lesson content.

## Validation

No type-check, lint, test, or build gate applies to Phase 1 (markdown/YAML only). The greppable-conformance re-run in the review-fix handoff verified all items:

- `rg -c '—' system/voice-rulebook.md` → zero (L2 caption introduced no em dash)
- `rg -n "H1-H5 confirmed against" system/voice-rulebook.md` → line 27 (L2 scoping present)
- `rg -n "stable canonical anchor" templates/generator/skill-implementation.md` → zero (L1 Mode-A phrase removed)
- `rg -n "carried as Mode-B runtime-read" templates/generator/skill-implementation.md` → line 73 (L1 Mode-B rationale present)
- All three voice-wired templates still return ≥1 voice reference (Appendix A check unchanged)
- Recommendation 1/2/3 anchors all present and greppable

The review's prior Appendix A checks (rulebook self-conformance, three templates voice-referenced, truthfulness pin, review/content-phase-review no diff, rulebook fidelity reconciliation, R6/R7 per-file verdicts) all remain passing. No regression.

## Assumption Validation Log

No AVL row closes in Phase 1. Both dvr-1-1 and dvr-1-2 documentation handoffs explicitly recorded the "no row closes this phase" disposition. The review confirmed this — A1–A5 are exercised by Phases 2–4 only. No AVL row changed in Phase 1.

## Coordination Notes

The coordination-note sweep in the review found only template *instruction* text mentioning `COORDINATION-NOTE (open)`, not a live token. Session-002 records "No out-of-scope findings deferred." No token flip to `(closed: dvr-1-review)` required; nothing carried past the phase.

## Diagrams

Phase 1 touched no architectural code and had no diagrams to evaluate. The review's diagrams array is empty.
