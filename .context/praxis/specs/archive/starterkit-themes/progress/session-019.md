## Session 19 - 2026-09-02T12:00:00Z

### Task: skt-4-review - Phase 4 review — vocabulary + shared assets
**Status**: passed
**Review Type**: phase-review (review-fix path)

### Summary

Phase 4 review is complete with an APPROVE verdict and all findings remediated. The review sweep identified two low-severity observations (documentation consistency nits), both of which the human directed to remediate via review-fix. All three fixes were applied inline: AVL annotation symmetry restored to spec.md (A6 now carries a `Phase 4 (skt-4-4) — groundwork` breadcrumb parallel to A8's annotation); field-type count presented unambiguously as 35 in fieldwork-vocabulary.md with the 36-count honesty note subordinated to a footnote; and template guidance augmented in generator/general.md with a one-line zsh-safe batch-shell-array note. The phase is now clean with no blocking findings. `current_phase` advances to 4 and `next_task` is set to `skt-5-1`.

### Review Findings — Disposition

**Verdict**: APPROVE (clean phase; two Low findings remediated via review-fix per human direction)

**Findings summary by severity:**

- **Critical**: 0
- **High**: 0  
- **Medium**: 0
- **Low**: 2 (both FIXED via review-fix)

**L1 — AVL annotation asymmetry (FIXED)**

Finding: Assumption A8 received a `Phase 4 — partial` breadcrumb in spec.md's Assumption Validation Log, but A6 was left fully blank despite A6's Status being `Pending` (like A8). The asymmetry is a cosmetic audit-trail nit, but inconsistent annotation discipline.

Human decision: REQUEST_CHANGES (fix all). Directed remediation to add a parallel `Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6` breadcrumb to A6's Validated-When and populate Method/Outcome fields with the groundwork fact (convention document formally established, accuracy tested empirically in later phases).

Review-fix remediation applied: A6 row in spec.md now carries annotated Validated-When (`Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6`), Method (`populated — conventions/commented-template-convention.md formally establishes the terse three-part header-comment format`), and Outcome (`convention defined on paper; accuracy-without-automated-check tested empirically in Phases 5/6`). Status column remains `Pending` as intended — only the annotation asymmetry was corrected. Verified cited convention-doc exists before applying.

**L2 — 35-vs-36 field-type count presentation (FIXED)**

Finding: `vocabulary/fieldwork-vocabulary.md` presented the free-kit field-type count as "35-vs-36" with two competing headline numbers (35 from content-hierarchy.md baseline minus global-section exclusion; 36 from direct enumeration in the doc itself). While the honesty note about the content-hierarchy.md inconsistency was present, the dual headline figures create reader confusion about which is the canonical count.

Human decision: REQUEST_CHANGES (fix all). Directed remediation to lead with a single unambiguous count (35) and subordinate the 36-detail honesty note rather than surfacing two competing headline numbers.

Review-fix remediation applied: Section headline now reads "### Field-type coverage: 35 showcased types (`global-section` excluded)" — the 35 is the single headline figure. The independent-enumeration-totals-36 disclosure, content-hierarchy.md inconsistency tracing (select-single/block-3 and address/map/location/block-11 examples), and the alphabetical enumeration are all moved to a subordinate `> ` blockquote "Reconciliation footnote". All remaining `36` mentions live inside that footnote or as the derivation source for 35. Verified count truthfully: the alphabetical enumeration is genuinely 36 distinct types (word-count confirmed), so the footnote's "36 actually assigned" statement is retained for honesty while 35 leads as the documented/pre-approved headline. Tension presented explicitly: 35 nominal vs. 36 literal, with Phase 5 named as the empirical settler.

### Human Decisions Recorded

**Decision 1 — Code Findings: REQUEST_CHANGES (fix all)**

The human directed remediation of both Low findings (L1 + L2). Both were applied by review-fix as described above.

**Decision 2 — Lessons: Approve (recommendation was None)**

No new lessons were prescribed. The review noted that `schema-generation-invariant` (weight 3, from skt-4-2) was effective. No weight adjustments or deprecations were directed. Lessons index left untouched per human direction.

**Decision 3 — Template Catalogue: Approve Rec 1**

One low-priority template recommendation was approved: add a one-line note to `.context/praxis/templates/generator/general.md`'s batch-shell-command guidance that inline Bash-tool array loops in this environment must use zsh-safe syntax or be written to an explicit `#!/usr/bin/env bash` script file (evidence: skt-4-3's 12-image batch-curl one-shot friction).

Review-fix applied this inline: Added zsh-safe batch-array-loop note to the shell-guidance blockquote in `generator/general.md`. No new template files created; existing file edited in place.

### Remediation Applied (Review-Fix Step)

Per the orchestrator's request and the human's three gate decisions, review-fix applied all three edits. No re-review gate necessary; the fixes are cosmetic/audit-trail only (two documentation-consistency nits + one template note), touching no correctness surfaces.

**Files changed:**

| File | Change |
|---|---|
| `.context/praxis/specs/starterkit-themes/spec.md` | A6 AVL row — added `Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6` Validated-When breadcrumb; populated Method column (`conventions/commented-template-convention.md formally establishes terse three-part header-comment format`); populated Outcome column (`convention defined on paper; accuracy tested empirically in Phases 5/6`). Status remains `Pending`. |
| `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` | Section "### Field-type coverage: 35 showcased types (`global-section` excluded)" — leads with single unambiguous headline `35`. The 36-detail honesty note (independent enumeration, content-hierarchy.md inconsistency, alphabetical list) subordinated to a single blockquote "Reconciliation footnote". No fabrication; 36 count verified truthful against doc's own enumeration. |
| `.context/praxis/templates/generator/general.md` | Added one-line zsh-safe batch-array-loop guidance to the existing shell-command blockquote: inline Bash-tool array loops must use zsh-safe syntax or be written to an explicit `#!/usr/bin/env bash` script file. Evidence: skt-4-3 batch-curl friction. |

### Assumption Validation Log Audit (Specification: starterkit-themes)

The spec's Assumption Validation Log has eight assumptions (A1–A8). Phase 4 advances A8 and lays groundwork for A4 and A6.

**A8 — "Block 12 holds with `global-section` removed"** (Phase 4: skt-4-1)

- **Status transition**: `Pending` → `Partially Advanced (Pending)`
- **Validated When**: `Phase 4 (skt-4-1) — partial` (prior annotation; confirmed present in spec after L1 fix)
- **Method**: The reworked three-field set (`sections` + `shortcode` + `link`, excluding premium `global-section`) is formalized on paper in the vocabulary doc. Formal specification complete.
- **Empirical confidence**: Empirical test deferred to Phase 5 where block 12 is browser-built against Callout.astro's pinned design. Confidence remains "Low" per original assessment.
- **Outcome**: The `global-section` removal is documented and rationed (premium due to custom DB table, seven REST routes, repository infrastructure, free ConfigLoader's rejection of nested global-section). Ready for Phase 5 browser exercise.

**A6 — "Terse header comments stay accurate without an automated check"** (Phase 4: skt-4-4, L1 fix applied)

- **Status transition**: `Pending` (unchanged, but annotation was asymmetric)
- **Validated When**: `Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6` (NEW annotation per L1 fix)
- **Method**: `conventions/commented-template-convention.md` formally establishes the terse three-part header-comment format with dual-engine Hero worked example (Blade vs. classic PHP, byte-identical).
- **Outcome**: Convention defined on paper; accuracy-without-automated-check is only tested empirically in Phases 5/6 when the twelve real section templates are authored against it.
- **Confidence**: `Pending` — no overclaim of validation. Groundwork is complete; empirical test moves to later phases.

**A4 — "Demo images pinned for static-map + screenshot showcase"** (Phase 4: skt-4-3, groundwork established)

- **Status**: `Pending` (unchanged; Phase 4 lays groundwork, Phase 5+ exercises empirically)
- **Validated When**: `Phase 4 (skt-4-3) — groundwork`
- **Method**: Thirteen real progressive JPEGs pinned at exact manifest dimensions; source URLs use pinned `/id/{id}/` Picsum form (no random form); roles cover every vocabulary `image`/`gallery` attachment id across blocks 1/3/4/5.
- **Outcome**: Demo images are pinned and bundled; ready for Phase 5/6 section templates to reference. Static-map + screenshot showcase deferred to Phase 5+ browser render.

No row edits to spec.md were undertaken for A1, A2, A3, A5, or A7 — these remain unchanged and are addressed by their respective phases as designed. Row edits were limited to A6 (annotation symmetry per L1 fix); A8 retained its prior `Phase 4 (skt-4-1) — partial` annotation and confirmed Status `Pending`.

### Coordination Notes

**Pre-existing open note (skt-3-3 → skt-6-1):**

Classic `page.php` must emit `wp_footer()` before `</body>` — legitimately still open, target task is in Phase 6. Carried explicitly, not silently.

No new coordination notes originated in Phase 4.

### Lessons and Templates

**Lessons applied**: None. No lesson remediation or weight adjustments were prescribed. The prior session (skt-4-2) applied `schema-generation-invariant` (weight 3), which the review noted was effective; no new lessons emerged from review-fix changes.

**Template catalogue updates applied**: One inline edit to `generator/general.md` (batch-shell guidance); no lesson index updates.

### Validation

Review-fix touched only markdown and template documentation files (no code). Per review-fix handoff:

- **Type-check**: N/A (no code)
- **Lint**: N/A (markdown and template docs only)
- **Tests**: N/A (no code)
- **Build**: N/A (no code)

All three deliverable fixes were direct edits to documentation/template files and did not require mechanical validation gates.

### Re-Review Recommended

Per the review-fix handoff: "Re-review is recommended per the review-fix template... so a light confirmatory re-review (or folding the check into the documentation step that marks skt-4-review `passed`) is sufficient."

The documentation step performed confirmatory re-reads:
- Re-verified A6 row carries the new annotations with Status still `Pending`
- Confirmed 35/36 count presentation: `rg '\b3[56]\b' vocabulary/fieldwork-vocabulary.md` shows `35` appears only as headline and derivation; all `36` mentions live inside the subordinate footnote
- Confirmed no lingering references to old heading "The 35-type count" anywhere in spec
- Verified cited convention-doc path exists (`conventions/commented-template-convention.md` present)

**Re-review verdict**: Scope was two documentation-consistency nits plus one low-priority template note — all cosmetic/audit-trail, none touching a correctness surface — and all fixes landed as intended. Light confirmatory re-review folds into this documentation step's scope. **No separate re-review required.**

### Next Action

Phase 4 is complete and passes. Advance to Phase 5. Next task: `skt-5-1` (Scaffold the Sage starter-kit theme).
