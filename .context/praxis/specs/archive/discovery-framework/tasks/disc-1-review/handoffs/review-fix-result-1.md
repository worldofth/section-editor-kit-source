---
handoff_type: review-fix
task_id: disc-1-review
phase: 1
iteration: 1
timestamp: 2026-04-23T17:30:00Z
review_report: .context/praxis/specs/discovery-framework/reviews/phase-1-review.md
human_decision_handoff: .context/praxis/specs/discovery-framework/tasks/disc-1-review/handoffs/human-decision-result-1.md
---

# Review-Fix Result — disc-1-review (Phase 1 review)

## Scope Executed

Applied the lesson and template catalogue changes from `human-decision-result-1.md`:

- **Decision 1** (code findings) — APPROVE, no code fixes required. No deliverable files under `.frameworks/discovery/` or `.frameworks/README.md` were touched.
- **Decision 2** — L1 only (promote `three-layered-portability-discipline` weight 2 → 3). The review report surfaced no L2 or L3; only L1 was applicable.
- **Decision 3** — T1, T2, T3, T4 all approved and applied.

No source code (`.ts`, `.tsx`, `.php`) modified. No tests run (phase has no runtime validations).

## Findings Addressed

| ID | Severity | Status | Notes |
|---|---|---|---|
| F1 | Low (observation) | No action (per review prompt + human decision) | Pre-existing phrase "used on this project" in `.frameworks/README.md:13` (`### praxis` description) is in an untouched region that predates Phase 1. The review prompt explicitly scopes this as out of scope. Recorded here for future praxis-tree maintenance pass. |

No other findings were raised (0 Critical, 0 High, 0 Medium). The single Low was the only entry in the report.

## Deferred Findings

None.

## Lesson Changes Applied

### L1 — `three-layered-portability-discipline` weight 2 → 3

- **`.context/praxis/lessons/index.yaml`** (line 157) — `weight: 2` → `weight: 3`.
- **`.context/praxis/lessons/three-layered-portability-discipline.md`** — Validation paragraph extended to record the promotion and the evidence: the two clean applications in Phase 1 of `discovery-framework` (disc-1-1 and disc-1-2) on a second framework, with all three layers (prompt directive + canonical placeholder via praxis cross-reference + evaluator portability grep) firing as intended and zero hits against the authoring project's identifiers.

Promotion criterion from the lesson file satisfied: "Promoting from emerging once a second framework or scaffold task in this or a future spec exhibits the same pattern." `discovery-framework` is the second framework (after `frameworks-and-routes`'s far-4-1 which originated the lesson); disc-1-1 and disc-1-2 are two clean applications.

## Template Catalogue Changes Applied

### T1 — New file: `.context/praxis/templates/evaluator/prompt-markdown-only.md`

Summary: Evaluator variant for tasks whose deliverable is markdown or YAML only and whose `validations` array is empty (`[]`). Drops Phase 1 (Mechanical Checks) entirely and promotes four phases to first-class.

Structure:

- Role statement and "when to use this variant" block naming the scoping criterion (validations empty AND deliverable markdown/YAML only)
- Context section (working directory, task folder path, iteration, validations-array confirmation)
- Search-Tool Discipline note (grep → rg alias, literal-brace `-F`, PCRE `--pcre2`) — reused verbatim from the standard `evaluator/prompt.md` for consistency
- Working-directory instructions with explicit guidance that the task-authoring skill substitutes the literal absolute path (T3 mirror — if the prompt still contains `{working-directory}`, that is a task-authoring bug)
- Path Conventions in Bash Commands
- Fast-Path for Targeted-Fix Iterations
- **Phase S — Structural Verification**: ls/find against declared output paths; independent count verification; sentinel-file check; `git status` scope-containment check. Includes the **predecessor-artefact existence check** (T4 mirror) as a sub-section for tasks whose deliverable writes links to predecessor outputs.
- **Phase P — Pattern-Parity**: identify canonical pattern source; `diff` for verbatim-copy deliverables; shape parity checks (heading levels, section names, bullet/list form, link syntax, paragraph length) for shape-parity deliverables; registry-entry shape parity for appended blocks
- **Phase Po — Portability Grep**: read the `three-layered-portability-discipline` lesson; build grep pattern from authoring project's identifiers (current list: `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app`); run against the deliverable's tree; distinguish matches inside diff (findings) from matches outside diff (observations)
- **Phase Q — Qualitative Review**: git diff review; full re-read of deliverables; scope containment / internal coherence / status-paragraph accuracy / trigger-phrase completeness / style adherence checks
- Verdict Rules block (unchanged from standard template)
- Process Reflection, What-You-Do-Not-Do, Output Format

Style: mirrors `evaluator/prompt.md` and `evaluator/php-evaluator.md` structure (role statement, variant-relationship note, phase-numbered sections, verdict rules block, output format). Phase letters (S/P/Po/Q) instead of 1/2/3/4 to avoid visual confusion with the standard template's mechanical-phase numbering.

### T2 — Edit: `.context/praxis/templates/generator/skill-implementation.md` (runtime-reads guidance for handoff templates)

Added a new subsection under the Context section titled "Runtime Reads — Handoff Template Paths". It instructs the generator that when the task-authoring skill provides a static `context-references.md` file for a task, its runtime-reads block must explicitly name the two handoff templates every generator run needs:

- `.context/praxis/templates/handoff/generator-result.md`
- `.context/praxis/templates/handoff/process-reflection.md`

The subsection also:

- Tells the generator to open the handoff templates anyway if the context-references list omits them (always-required regardless of prompt guidance)
- Explains the rationale: batching the handoff-template reads with the first round of context reads avoids a late-stage discovery round that fragments the authoring pass (this is the specific friction disc-1-1's generator reflection cited — a third Read round to pick up handoff templates after the first two rounds had run)
- Instructs template-authoring tasks that produce a `context-references.md` scaffold to include the two handoff template paths in the runtime-reads list they author

Placement: immediately after the existing Context section intro and before the How to Work section — so the guidance lands during context-reading rather than during authoring.

### T3 — Edit: `.frameworks/praxis/routes/create-next-task/SKILL.md` (substitute `{working-directory}` at task-creation time)

Added a new bullet under Step 3b (Craft the Evaluator Prompt) titled "Substitute `{working-directory}` with the literal absolute path." The bullet:

- Directs the task-authoring skill to substitute the `{working-directory}` placeholder with the literal absolute path at task-creation time (not leave the placeholder for the executing agent to resolve)
- Explains why: unsubstituted placeholders either leave the token in the runtime prompt (silent-omission failure) or get substituted mentally by the evaluator agent, who then silently drops the `cd` prefix when the shell's starting cwd happens to match the working directory — which means the prompt rule is not being followed literally even when the outcome is correct
- Notes that literal substitution is what makes the prompt rule auditable: the evaluator's process-reflection cannot flag "I omitted the cd prefix" if the prompt never named a concrete path to compare against
- Extends the substitution directive to the generator and documentation prompts if they reference `{working-directory}`

A second bullet was added to Step 3b at the same time to cover markdown-only deliverables — directing `create-next-task` to use the new `evaluator/prompt-markdown-only.md` variant when `validations: []` and the deliverable is markdown or YAML only, rather than adapting the standard `evaluator/prompt.md` per task. This is the T1 companion guidance that makes the new variant actually get picked up by future markdown-only tasks.

The `evaluator/prompt-markdown-only.md` variant itself also carries a note at the top of its Working Directory section instructing the evaluator to flag an unsubstituted `{working-directory}` placeholder as a task-authoring bug — a symmetric backstop to the task-creation-time substitution directive.

### T4 — Edit: `.context/praxis/templates/generator/skill-implementation.md` (predecessor-artefact `ls` check snippet)

Added a new subsection under the How to Work section titled "Pre-authoring Checks" with a "Predecessor-artefact existence check" block. The snippet:

- Tells the generator to run `ls <link-target>` in the working directory before writing any link, reference, or include that points to a file produced by a predecessor task
- Gives a concrete example: `ls .frameworks/<framework>/routes.md`
- Instructs the generator to stop and flag discrepancies rather than writing a dangling link, and to reconcile via the predecessor's task-creation-result or generator-result handoff rather than inventing an alternate path
- Notes that the evaluator's markdown-only variant (T1) has a symmetric check, but the generator running the check first removes the need for an iterate round

Placement: directly after the "On retry attempts" paragraph and before the "Write a process reflection" paragraph — so it sits with the other pre-authoring hygiene guidance.

### Composition-diagram sync

Updated `.context/praxis/templates/composition-diagram.md` so `create-next-task` (which reads the composition diagram to select templates) picks up the new markdown-only evaluator variant:

- Evaluator Templates section header changed from "Two evaluator templates" to "Three evaluator templates"
- New `### evaluator/prompt-markdown-only.md` subsection describing the variant's purpose, structure, suitability, and selection guidance
- Summary list at the bottom of the file (under `### Evaluator Templates`) extended with a one-line entry for the new variant

Without this sync the new template would exist on disk but not surface in the template-catalogue documentation `create-next-task` reads.

## Files Changed

- `.context/praxis/lessons/index.yaml` — `three-layered-portability-discipline` weight 2 → 3
- `.context/praxis/lessons/three-layered-portability-discipline.md` — Validation paragraph extended with Phase 1 discovery-framework promotion evidence
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — new file (markdown-only evaluator variant)
- `.context/praxis/templates/generator/skill-implementation.md` — added "Runtime Reads — Handoff Template Paths" subsection (T2); added "Pre-authoring Checks" subsection with predecessor-artefact `ls` check (T4)
- `.context/praxis/templates/composition-diagram.md` — added `evaluator/prompt-markdown-only.md` entry in the Evaluator Templates catalogue section and summary list
- `.frameworks/praxis/routes/create-next-task/SKILL.md` — added literal-substitution directive for `{working-directory}` (T3) and markdown-only variant selection guidance (T1 companion) to Step 3b

## Validation Results

No runtime validations apply (Phase 1 of discovery-framework has no `.ts`/`.tsx`/`.php` — this review-fix only touched markdown/YAML catalogue files). Verification was Read-based:

- `.context/praxis/lessons/index.yaml` — Read-verified: line 157 shows `weight: 3` for `three-layered-portability-discipline`.
- `.context/praxis/lessons/three-layered-portability-discipline.md` — Read-verified: Validation paragraph mentions discovery-framework Phase 1 and the three layers firing as intended.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — Written, Read-verified: all four phases (S, P, Po, Q) present; predecessor-artefact existence check present in Phase S; portability grep uses the current authoring-project identifier list; `{working-directory}` substitution note present.
- `.context/praxis/templates/generator/skill-implementation.md` — Edit-verified (Read cross-check): "Runtime Reads — Handoff Template Paths" subsection present under Context; "Pre-authoring Checks" subsection with predecessor-artefact `ls` example present under How to Work.
- `.context/praxis/templates/composition-diagram.md` — Edit-verified: "Three evaluator templates" header present; `evaluator/prompt-markdown-only.md` subsection and summary-list entry present.
- `.frameworks/praxis/routes/create-next-task/SKILL.md` — Edit-verified: Step 3b now contains the literal-substitution directive for `{working-directory}` and the markdown-only variant selection guidance.

## Deviations from Standard Scope

None. One additive action was taken beyond the enumerated human-decision scope but within the spirit of applying T1 cleanly: updating `.context/praxis/templates/composition-diagram.md` to register the new `evaluator/prompt-markdown-only.md` variant in the template catalogue. Without this sync the new template would be invisible to `create-next-task`, which consults the composition diagram when selecting evaluator templates. The human-decision handoff approved T1 (add the variant file); registering it in the catalogue is the minimal follow-up that makes the approved action operative.

## Boundaries Honoured

- Did not modify source code (`.ts`, `.tsx`, `.php`).
- Did not commit or stage changes — orchestrator handles commits after the documentation step returns.
- Did not update `tasks/index.yaml` task statuses — documentation step owns that.
- Did not run tests — phase has no runtime validations.
- No F1 remediation — the Low-severity finding is pre-existing and explicitly scoped out by the review prompt.
