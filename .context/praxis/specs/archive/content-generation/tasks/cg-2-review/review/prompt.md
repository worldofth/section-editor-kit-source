# Review — Phase 2: translate-to-angle + `./content`

You are reviewing phase `2` of spec `content-generation`. The spec directory is `.context/praxis/specs/content-generation`. Phase 2 has one implementation task, `cg-2-1`, whose deliverable is the `translate-to-angle` generator template, the fixed angle-artefact schema, and the `./content/{piece}/` convention.

## Methodology and output format — read the base template first

Read `.context/praxis/templates/review/phase-review.md` in full and follow it as the source of truth for the review methodology and the report's output format. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each with its prescribed sub-headers, followed by the final `## Recommendation`.
- The **four pre-spine headers** — `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- The severity-prefix finding scheme (`C1`, `H1`, `M1`, `L1`).
- The context-loading procedure (task index, progress sessions, task-creation handoffs, previous-review check, git history and diff, lessons, config, and the open coordination-note sweep).

Do not re-author the report shape here — the base template owns it. This prompt only adds Phase 2's specific focus, retunes the validation step for a markdown/YAML phase, and specifies the phase-specific appendices. Save the report to `.context/praxis/specs/content-generation/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report exists).

## This is a markdown/YAML phase — retune the validation step

Phase 2's deliverable is praxis-template content; `cg-2-1`'s `validations` array is `[]` and there is no runtime suite. Where the base template's "Running Validation" step runs type-check / lint / test / build, substitute a **markdown-review** pass and record it in the `## Validation Results` table with those rows marked `N/A (markdown/YAML deliverable — no runtime surface)`. The real validation substance for this phase lives in Appendix A below (cross-source parity) and in the Section 1 findings. Do not report a red or missing runtime gate as a finding — there is no gate to run; the absence is by design and is recorded in the task manifest.

Still run the base template's git-history and git-diff steps to scope what changed, and still run the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/content-generation/progress .context/praxis/specs/content-generation/tasks`) and disposition every open note to closure.

## Phase 2 focus areas (layer onto Section 1)

Assess `cg-2-1`'s deliverable against what the spec and plan require of translate-to-angle. Route code-level findings into Section 1 at the appropriate severity; route lesson observations to Section 2 and template-catalogue observations to Section 3.

- **Assembly-not-invention.** The template must frame translate-to-angle as assembling and citing a fixed angle from the corpus, not inventing one. A template that reads as free authoring rather than corpus assembly is a finding.
- **Correct step framing (High if wrong).** translate-to-angle must be an autonomous assembly-and-citation step that is a commit gate — NOT a `type: co-authoring` step and NOT a human-in-the-loop drafting loop. A single human commit-confirmation on an already-assembled angle is acceptable; a co-authoring loop is not (it contradicts the Phase-1 architecture and the immutability guarantee).
- **Immutability.** The angle is written once and is immutable for the life of the piece; a needed angle change starts a new piece. Confirm the template states this.
- **`./content/{piece}/` convention.** Repository-root location with the "generated content, not project context" rationale; the template documents the convention and does not create the tree.
- **Composition fit.** The template's step conventions match Phase 1's committed shape (flat-array `pipeline:` dialect, `handoffs/{step}-result.md` handoff naming, `./content` as the content target). Verify against `.frameworks/praxis/references/task-folder-schema.md` and `.context/praxis/templates/base/co-authoring-pipeline.yaml`.
- **Lesson alignment.** `cg-2-1`'s prescribed lessons are `spec-assumption-verification` and `cross-source-schema-parity`. Perform the base template's three-step lesson-alignment verification for each: what was prescribed, what the progress session reports, and what the deliverable evidence shows. The load-bearing check is whether the template embeds a *verify-at-runtime* discipline for its own future executing agent, not merely whether cg-2-1's generator verified the corpus once.
- **Catalogue registration (Section 3).** `cg-2-1` adds a new template file, `translate-to-angle.md`, under `.context/praxis/templates/generator/`. The framework's catalogue is review-driven: a new template file must be registered in `.context/praxis/templates/composition-diagram.md` (a Generator-Templates subsection plus a `Template Reference` list entry) or it will never be selected by `create-next-tasks`. Confirm whether `cg-2-1` already registered it; if not, raise a Section 3 recommendation to add the catalogue entry (and any selection guidance contrasting it with the sibling generator templates) so review-fix lands it. If `cg-2-1` did register it, verify the subsection and the `Template Reference` list agree and that the H3 path is backtick-wrapped per the catalogue's own convention.

## Phase 2-Specific Analyses (appendices — after Section 3, before `## Recommendation`)

Emit these under a single `## Phase 2-Specific Analyses` header, following the base template's appendix pattern (appendices operationalise phase-specific verification without competing with the spine). Both appendices are mandatory for this phase; keep their names canonical so the retrospective reads cleanly.

### Appendix A — Cross-Source Angle-Artefact Parity

Independently re-verify, do not trust the task evaluator's recorded passes:

1. **Key-to-source reconciliation.** For every key group in the angle-artefact schema (reader/audience, altitude call, voice/tone pointers, per-channel facet map, resolved category noun + term-hazards, citations), confirm the template names the canonical corpus source it derives from and that the source path resolves on disk. Present a table (Key group | Named corpus source | Path resolves? | Verdict). A schema key with no named source, or a cited path that does not resolve, is a finding.
2. **Altitude-rule verbatim check.** If the template quotes the altitude rule, open `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/production-workflow-v1.md` and confirm the quoted wording appears there verbatim. A quote not present in the source is Critical; a paraphrase presented as a quote is High. If the template cites-by-reference rather than quoting, confirm the reference points at that file.
3. **Three-seam reconciliation.** Confirm the template names all three seams (category noun; dev-tier-only cycle scope; "agency"/"page builder" term hazards) and routes each to the marketing cycle briefing as authoritative. Spot-check the seam flags against `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/audience-positioning-inputs-v1.md` and the banned-term status of "page builder" against `.context/brand/subjects/wp-component-editor/system/voice.yaml`. Record each seam's verdict.

### Appendix B — Spec-Level Acceptance Closure

Walk the spec's Acceptance Criteria block and assess MET / UNMET for the criterion this phase is scoped to close: "translate-to-angle produces a fixed, immutable angle artefact in `./content/{piece}/` assembled and cited from the corpus bundle with the three seams reconciled via the marketing cycle briefing." Because this phase authors the *template* rather than running it against a live piece, state the closure precisely — the template establishes the mechanism; a live angle-artefact instance is produced when a real piece runs translate-to-angle in a later spec. Then address the Assumption Validation Log: A2 ("the marketing cycle briefing is the authoritative reconciliation of the corpus seams") — assess whether this phase's evidence (the template's seam-routing rule, verified in Appendix A) supports advancing A2 from Pending, and if so, recommend the row transition as a Section 1 Medium finding (the fix is a small `spec.md` edit, per the base template's assumption-validation dimension). Include a cross-spec residue check if any Phase-1 concept was expected to be superseded.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale.
