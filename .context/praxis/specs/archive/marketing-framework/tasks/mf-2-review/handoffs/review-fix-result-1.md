# Review Fix: Phase 2 (marketing-framework, mf-2-review)

Scope honoured verbatim from the human-decision handoff (`handoffs/human-decision-result-1.md`):
- **Decision 1 (code findings): APPROVE** — no code remediation. The single Low (L1, conversion-hub no hard-gate Consumes) rides forward as a Phase-4 runner-author awareness note; no Phase-2 deliverable edit.
- **Decision 2 (lessons): none** — no new lessons, no weight changes, no rewrites/deprecations/merges. Nothing to apply.
- **Decision 3 (template catalogue): T1 + T2 approved** — applied inline in this one dispatch.

No findings were re-presented, no scope expanded or shrunk, no human re-ask. No ambiguity or review-report contradiction surfaced.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: conversion-hub.md declares no hard-gate Consumes entry | Low | Deferred (per Decision 1) | Carried forward as a Phase-4 runner-author awareness note; no Phase-2 edit, per APPROVE. |

No Critical/High/Medium findings existed. No code remediation was in scope.

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1: conversion-hub no hard-gate Consumes | Low | Human APPROVE — defensible design choice; enforcement confirmed at subject-entry foundation gate, noted for the Phase-4 runner author, no deliverable edit. |

## Lesson Changes Applied

None. Decision 2 recorded no lesson recommendations. `lessons/index.yaml` and `total_lessons` untouched.

## Template Catalogue Changes Applied

**T1 — new `templates/generator/markdown-content-authoring.md` (Section 3 Recommendation 1, priority medium).**
Created the new generator template codifying the recurring "`general.md` reshaped as a static-markdown content brief" reshape (bcf-2-1, mf-1-2, mf-2-1, mf-2-2). It keeps the shared content-authoring disciplines (batched read-before-writing, minimalism, facts-are-hypotheses framing, self-contained-prompt + runtime-read-list shape, Lessons-applied enumeration discipline), strips all coding/build/test disciplines, and substitutes two fill-per-task slots: a **Schema-Conformance Contract** (per-file structural grep for the exact heading/key spine; cross-file-contract reconciliation in both directions; content-register facts matched to the spec verbatim with the spec line cited) and a **Portability / Anti-Grep Self-Check** (zero authoring-project identifiers, `{subject-id}` path placeholders, donor-key anti-grep with zero-hit evidence recorded for the evaluator to replay). It also carries the Predecessor and canonical-source runtime-read discipline (lesson `cross-category-schema-parity-via-predecessor-read`). Selection guidance distinguishes it from `skill-implementation.md` (praxis infrastructure with frontmatter/dispatch), `general.md` (code), and `strings-extraction.md` / the voice-rewrite + product-docs catalogue-notes (relocate/rewrite existing copy or author prose against code).

**T2 — reuse-guidance note added to `templates/review/phase-review.md` (Section 3 Recommendation 2, priority low).**
Added a new `### Reusable Pattern: Two-Appendix Schema-Parity + Lens-Reconciliation (First-Consumer Schema-Anchor Phases)` subsection under Phase-Specific Adaptation (after the four-appendix behavioural-validation worked example, before the Git-History Preservation Audit). It names the compact two-appendix shape — Appendix A Schema-Parity Audit (first-consumer independent re-run: per-file structural greps, registry three-way match, donor/portability anti-grep) and Appendix B Lens-Reconciliation Audit (per-unit cross-file lens/coverage contract, table shape, sizing band) — with the independence discipline (re-run, do not trust evaluator passes) called out as load-bearing, and reuse guidance for the successor phase's review. Cites `marketing-framework` Phase 2 review Appendices A/B as the canonical reference.

**Composition diagram sync (`templates/composition-diagram.md`):**
- Added the `### `generator/markdown-content-authoring.md`` H3 subsection (backtick-wrapped path per authoring conventions) under Generator Templates, immediately after `generator/general.md`, with What-it-contains / Suited-for / Examples / Selection-guidance blocks matching surrounding subsection density.
- Added a "Selection guidance (content-authoring reshape)" pointer inside the `generator/general.md` subsection routing net-new schema-conformant content authoring to the new template instead of a hand-reshape.
- Added the one-line `generator/markdown-content-authoring.md` entry to the `## Template Reference` list under Generator Templates.
- The two existing `general.md`-reshape catalogue-notes (voice-rewrite-over-stores, product-documentation-brief) were reviewed and left unchanged: both cover *prose* sub-shapes (rewrite-existing-copy / author-prose-against-code) distinct from this template's net-new schema-conformant content family; the new subsection cross-references them so the boundary is explicit without conflating the families.

Verification checklist (backtick-aware, per review-fix base template): new template file exists; its H3 anchor resolves (`rg '^### .generator/markdown-content-authoring.md'` → 1 hit); Template Reference entry present (1 hit); T2 subsection present; general.md selection pointer present. Template Reference list and per-category subsections agree on the template set.

## Validation

No product validation gates apply — this is a template-catalogue (markdown) change only, no runtime source touched (`validations: []` phase; the review report recorded type-check/lint/test/build as N/A). The applicable re-checks are the catalogue-sync greps above, all passing:
- `rg -n '^### .generator/markdown-content-authoring.md' composition-diagram.md` → line 731 (1 hit)
- `rg -n '^- .generator/markdown-content-authoring.md' composition-diagram.md` → line 1095 (1 hit)
- `rg -n '^### Reusable Pattern: Two-Appendix' review/phase-review.md` → line 234 (1 hit)
- New file `generator/markdown-content-authoring.md` present on disk (~11k).

No re-review is needed for this remediation: it applies two human-approved catalogue improvements for future phases and makes no change to any Phase-2 deliverable, so the APPROVE verdict on the Phase-2 work stands unchanged.

## Intended Wave Commit Message (orchestrator owns the commit)

```
[mf-2-review]: docs - Apply approved template-catalogue updates (T1 markdown-content-authoring template, T2 two-appendix review pattern)

T1: add generator/markdown-content-authoring.md codifying the recurring
general.md static-content-brief reshape (bcf-2-1/mf-1-2/mf-2-1/mf-2-2);
register in composition-diagram.md (H3 subsection + Template Reference +
general.md selection pointer). T2: add the two-appendix Schema-Parity +
Lens-Reconciliation reusable-pattern note to review/phase-review.md.

Decision 1 APPROVE (no code remediation); Decision 2 no lesson changes.
No Phase-2 deliverable edits.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

## Files Changed

- `.context/praxis/templates/generator/markdown-content-authoring.md` — new template (T1)
- `.context/praxis/templates/composition-diagram.md` — new H3 subsection + Template Reference entry + general.md selection pointer (T1 sync)
- `.context/praxis/templates/review/phase-review.md` — new two-appendix reuse-guidance subsection (T2)
