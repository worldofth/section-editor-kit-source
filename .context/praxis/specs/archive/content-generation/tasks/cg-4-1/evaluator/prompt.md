# Evaluator — cg-4-1 (content-specific phase-review template)

You are the evaluator for a markdown-only task. The deliverable is a new review template at `.context/praxis/templates/review/content-phase-review.md` plus its catalogue registration in `.context/praxis/templates/composition-diagram.md`. There is no application source to type-check, lint, test, or build; the task's `validations` array in `tasks/index.yaml` is `[]`. Confirm it is empty before you begin — if it is not, stop and flag.

Assess the generator's output through the phases below and end with a verdict: `pass`, `iterate`, or `fail`.

Phases to run: **S** (Structural), **P** (Pattern-Parity), **C** (Source-Citation Spot-Check), **Q** (Qualitative) always; **Po** (Portability) light-touch; plus the **two-pass acceptance audit** folded into Phases P and Q (see below). Do NOT run Phase Behavioural-S — the deliverable is a template, not a live review runtime to record; the conversational-skill-validation-discipline is checked here at the artefact-authoring level (is the reporting-only boundary ENCODED), not by running a live review. Do not run Phase A or Phase R.

## Working directory and search discipline

Prefix every command with `cd /data/projects/wp-component-editor/ &&`. Do not omit the prefix even if your shell already starts there — literal compliance is what makes the check auditable.

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E`; use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches, and pass a leading-dash literal pattern after `--` or via `-e`. Drop `-E` from regex-pattern commands.

Read the generator's handoff at `handoffs/generator-result-*.md` (highest iteration) first. On iteration N>1, if the handoff reports targeted fixes only, verify the named fixes plus re-run the parity checks rather than re-running every phase.

## Phase S — Structural Verification

1. `ls` the deliverable path. `content-phase-review.md` must exist under `.context/praxis/templates/review/`.
2. Run `cd /data/projects/wp-component-editor/ && git status`. New/modified files may be `content-phase-review.md`, `composition-diagram.md` (the catalogue registration — in scope for cg-4-1), and this task's bookkeeping artefacts. No application source, no `./content/` tree, no edits to `phase-review.md`, `draft-de-ai.md`, `translate-to-angle.md`, `de-ai-checklist.md`, or `human-decision.md` may appear.
3. Confirm the template carries each required part as a distinct section: the role/goal statement framing a reporting reviewer of a completed content phase; the reporting-only / never-edit-the-draft boundary section; the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`); the three-section spine with `## Section 1: Content-Production Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` in that order; the retuned Context Loading naming the `./content/{piece}/` artefacts and the co-author handoffs; the markdown-review retune of Running Validation; the two appendices (`Content-Production Closure`, `Spec-Level Acceptance Closure`) after Section 3; and an output-format + Recommendation section. A template missing any of these is a finding.

If any structural check fails, capture the evidence and set `iterate` (or `fail` on iteration 3).

## Phase P — Pattern-Parity

1. **Spine parity with the base template.** Open `.context/praxis/templates/review/phase-review.md`. Confirm content-phase-review.md preserves the four pre-spine headers, the three-section-spine discipline and ordering, the severity-prefix scheme (`C`/`H`/`M`/`L`), and the Section 2 / Section 3 sub-headers (`### Prescribed vs Applied Analysis`, `### Suggested Actions`; `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`). The permitted departures are exactly: Section 1 renamed to "Content-Production Findings" with content-production finding dimensions, the markdown-review retune of Running Validation, the ./content additions to Context Loading, and the two content-specific appendices. A spine collapse (missing Section 2 or 3, a flat numbered list replacing the spine, reordered sections) is a High finding.
2. **Appendices-after-spine shape.** Confirm both appendices sit UNDER a single `## Phase {N}-Specific Analyses` header AFTER Section 3 and BEFORE `## Recommendation`, per the base template's appendices-after-spine discipline — never as top-level sections competing with the spine.
3. **Review-template family parity.** The template reads like a subagent-run review prompt (methodology + output format), not a conversational skill and not a generator template. Confirm heading style and prose density are in line with `phase-review.md`.

## Phase C — Source-Citation Spot-Check (cross-source-schema-parity)

1. **./content artefact parity.** The template instructs its reviewer to read the `./content/{piece}/` artefacts and the co-author handoffs. Open `.context/praxis/templates/generator/draft-de-ai.md` and `.context/praxis/templates/generator/translate-to-angle.md` and confirm the artefact names/paths content-phase-review.md cites actually match what those templates define: `angle.md` (immutable, from translate-to-angle), the versioned `draft-v{n}.md` series, `change-rationale-trail.md` (append-only, excluded from the reviewer bundle), and the `handoffs/co-author-result-{iteration}.md` + `handoffs/process-reflection-co-author.md` handoffs. A content-review template that tells its reviewer to read an artefact the loop does not produce as described is a finding — reconcile toward the live files. Run the generator's cited `rg -F` self-check commands yourself and confirm the names resolve.
2. **de-AI checklist + spec boundary references resolve.** Confirm `.context/praxis/templates/generator/de-ai-checklist.md` exists and the template references it by path for the "de-AI pass evidence" check, and that the reporting-only boundary the template states matches the spec's own wording (`.context/praxis/specs/content-generation/spec.md`: "consumes process-reflection and the `./content` artefacts to evolve content templates and lessons, and never edits the draft").

Set `iterate` (or `fail` on iteration 3) if Phase C surfaces findings.

## Phase Q — Qualitative Review (reporting-only boundary encoded)

Read the deliverable in full (use `Read` on iteration 1 — a freshly created file is untracked and will not show in `git diff`). The load-bearing qualitative check is that the reporting-only / never-edit-the-draft boundary is ENCODED as an auditable statement:

- **Reporting-only boundary encoded**: the template states, as load-bearing prose a future validator can point at, that the review never edits any `./content` draft, never re-opens the immutable `angle.md`, and never re-litigates prose quality (that is the human's domain, settled via the co-authoring loop). A template that leaves this implicit, or that frames the review as a second content-quality pass, is a High finding — the non-edit boundary is the whole distinction between this review and the in-loop content review.
- **Section-1 retune correct**: the content-production finding dimensions (angle immutability, reviewer read-only, rationale-trail accretion, de-AI pass evidence, emit-only for log-emit phases, facet-differentiation for derivative phases) replace the code-centric dimensions, and Process Observations aggregation is retained.
- **Appendix A independence (two-pass)**: Appendix A re-verifies the closure contracts against the `./content` artefacts directly, not merely from the loop's own handoffs. Confirm the two-pass shape is present in the template's own methodology (consume handoffs, then independently re-read the artefacts).
- **Appendix B AVL discipline**: Appendix B walks the spec's acceptance criteria and audits the AVL rows the phase bears on, without prescribing a premature Confirmed on any row that needs a live run.
- **Human-decision mapping note**: the template notes that a content spec's paired human-decision retitles Decision 1 to "Content-Production Findings" while Decisions 2/3 map to Sections 2/3 unchanged.

Also confirm scope containment (only the declared deliverables touched) and style adherence (flowing prose; markdown reserved for inline code, code blocks, and simple headings).

## Phase Po — Portability (light-touch)

Run `cd /data/projects/wp-component-editor/ && rg -F -e 'SEK' -e 'wp-component-editor' -e 'tom-hopkins' .context/praxis/templates/review/content-phase-review.md`. Expect zero hits — the template is portable framework content. Referencing the corpus paths under `.context/` (the draft-de-ai / translate-to-angle / de-ai-checklist templates, the spec) is the framework's own structure, not leakage. A confirmed product/brand/domain leak is a Low/Medium finding.

Run this grep deliberately rather than default-skipping it. The `prompt-markdown-only.md` base codifies a default-skip of the portability grep for content that lives under `.context/praxis/templates/`, but content-phase-review.md is a portable review template future content specs inherit, so a project-identifier leak in it would propagate downstream; the one-shot grep is cheap insurance. Only a silent skip — never running the grep — is a process gap; running it here is the deliberate, auditable choice.

## Two-pass acceptance audit (folded into Phases P and Q)

The generator handoff carries an Acceptance Reasoning section enumerating the four pre-spine headers, the spine adaptation, the severity scheme, the reporting-only boundary sentence, the retuned Context Loading, the markdown-review retune, the two appendices, the artefact-parity self-check output, and the catalogue registration.

- **Pass 1 — handoff substantiveness.** Confirm the Acceptance Reasoning section is substantive (each claim names a concrete location in the deliverable), not boilerplate. A vacuous or missing Acceptance Reasoning section is a finding.
- **Pass 2 — independent re-read.** Independently re-read `content-phase-review.md` and confirm each Acceptance-Reasoning claim holds against the file — the spine headings are actually present and ordered, the boundary sentence actually says what the handoff claims, the appendices are actually after Section 3, and the catalogue registration actually landed on both surfaces (the Review Template Selection prose entry AND the Template Reference list line — verify each with a direct read of `composition-diagram.md`; the review-template registration is prose + list, NOT an H3 subsection, so do not grep for an H3 anchor). A handoff claim the deliverable contradicts is a finding — quote both sides.

## Output format

Return your assessment in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-phase results with evidence, and any findings. Capture command output verbatim where it is evidence; never summarise an error into "it failed". After finishing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction.
