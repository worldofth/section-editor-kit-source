# Phase 1 Review — discovery-framework

- **Spec**: discovery-framework
- **Phase**: 1 — Framework scaffold and registration
- **Iteration**: review (initial)
- **Date**: 2026-04-23
- **Reviewer model**: Opus 4.7 (1M context)

## Executive Summary

Phase 1 delivered exactly the scaffold intended: the `.frameworks/discovery/` tree with five directories, a nine-route `routes.md`, a verbatim-copy `communication-style.md`, a `docs/README.md` stub, `.gitkeep` sentinels in the two empty directories, and a `### discovery` registry entry inserted in `.frameworks/README.md` between the `### praxis` entry and the `## Routing Protocol` H2. The deliverable is markdown-only; no runtime code was touched.

Portability discipline held across every produced file. The confirmatory grep (`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app"`) returned zero matches across `.frameworks/discovery/` and across the new `### discovery` section of `.frameworks/README.md`. Pattern parity against `.frameworks/praxis/` is tight — same header/status/H2/bullet shape in `routes.md`, same H3/Routes-index/paragraph shape in the registry entry, byte-for-byte diff-clean on `communication-style.md`. Status paragraph explicitly warns the routing protocol not to dereference SKILL.md paths until they exist. Scope containment is clean — only the expected files appear in `git status` and `git diff --stat`. The Assumption Validation Log is unchanged (correct — Phase 1 does not exercise A1–A6).

**Findings by severity**: 0 Critical, 0 High, 0 Medium, 1 Low (observation only, pre-existing in an untouched region of `.frameworks/README.md`).

**Recommendation**: **APPROVE**. The phase meets intent and no remediation is required before Phase 2. The single Low-severity item is pre-existing and explicitly out of scope per the review prompt.

## Findings

### F1 — Pre-existing project-coupling phrase in untouched praxis registry entry

- **Severity**: Low (observation)
- **File**: `.frameworks/README.md:13`
- **Description**: The existing `### praxis` description paragraph contains the phrase "used on this project", which is a mild project-coupling phrase in content that predates Phase 1 and was not modified by disc-1-2. The new `### discovery` entry correctly avoids this phrasing.
- **Why it matters**: This is not a Phase 1 finding — the review prompt explicitly flags hits in untouched regions of `.frameworks/README.md` as pre-existing and out of scope. Recording it here preserves the observation for future cleanup passes against the praxis tree, not as a blocker for disc-1-review.
- **Remediation recommendation**: None for this phase. If a future maintenance pass against the praxis tree applies the three-layered-portability-discipline retroactively, this phrase is a candidate for rewording to something like "used in this framework" or "used here when applied".

(No other findings. The four `Critical`, `High`, `Medium` buckets are empty.)

## Task Design Assessment

### disc-1-1 — Scaffold `.frameworks/discovery/` and author routes.md + communication-style

**Prompt effectiveness**: The task-creation reasoning specified four files, five directories, verbatim communication-style copy, nine routes under four workflow-stage groupings, Status paragraph with explicit "SKILL.md files do not yet exist" warning, and portability discipline layer 1. The generator delivered exactly that. The generator's own reflection recorded zero Write retries, zero Edit retries, and zero portability grep hits on the first run. The routes.md shape matches praxis/routes.md closely — header paragraph, lazy-loading paragraph, Status paragraph, H2 stage groupings, bullet + `Trigger phrases:` form, relative `routes/<name>/SKILL.md` links.

**Prompt issues**: The generator reflection identifies one minor item — the static context file `generator/context-references.md` did not pre-state that `.context/praxis/templates/handoff/` files must be read before authoring handoffs. The generator had to do a third Read round to pick up the handoff templates after the first two rounds had already run. This is a prompt-design refinement, not a correctness issue; the handoff output is correct either way.

**Template catalogue usage**: `generator/skill-implementation.md` was adapted (embedding the portability lesson's layer 1 with a concrete strip-list, pinning file counts at four files / five directories, and directing the generator to canonical pattern sources). `evaluator/prompt.md` was heavily adapted — the mechanical-check phase was entirely removed (validations array empty) and replaced by three new phases: Structural Verification, Pattern-Parity and Portability Grep, and Qualitative Review. This adaptation was the right call — the standard template's Phase 1 does not fit a no-runtime deliverable and the structural+parity+portability phases substitute appropriately.

**Validations accuracy**: Empty `validations` array was the right call. No mechanical-check gap materialised that a structural/parity/portability phase missed. No rework. No re-iteration.

### disc-1-2 — Register discovery framework in `.frameworks/README.md`

**Prompt effectiveness**: The generator produced a clean registry entry matching the praxis entry's three-element shape (H3 + Routes index link + description paragraph), placed in the prescribed location between `### praxis` and `## Routing Protocol`. The description paragraph covers the four required points (framework purpose, four category groupings, long-arc accretion distinction from praxis, pointer to routes.md). The paragraph runs four to seven sentences depending on how you count (the generator's handoff claims seven; the evaluator's report claims four — in practice the paragraph is a single prose block with four full sentences where some contain multiple clauses; length is within the 4–8 target either way).

**Prompt issues**: No friction recorded in the generator's reflection. The pseudo-diff in the prompt removed ambiguity about the insertion point and the Routes-index-line format was pinned exactly, so the generator did not need to vary it stylistically. The pre-write `ls .frameworks/discovery/routes.md` check for the predecessor artefact worked as designed.

**Template catalogue usage**: Same adaptation pattern as disc-1-1 — `generator/skill-implementation.md` was adapted with layer-1 portability directive; `evaluator/prompt.md` dropped the mechanical phase and added Structural / Parity / Qualitative phases. One small evaluator addition was specific to this task: a predecessor-artefact existence check for `.frameworks/discovery/routes.md` via `ls`, catching the case where disc-1-1 might have produced the file at a different path.

**Validations accuracy**: Empty `validations` array was the right call. No mechanical-check gap materialised that the adapted evaluator missed. No iteration required.

### Cross-task pattern

Both tasks adapted the evaluator template in the same way — dropping Phase 1 (mechanical checks) and inserting Structural + Pattern-Parity + Portability + Qualitative phases. The customisations sections of both `manifest.yaml` files describe nearly-identical adaptations. This is a signal that a markdown-only variant of `evaluator/prompt.md` should exist in the template catalogue rather than being re-adapted per task.

## Process Observations

Aggregated from the six `process-reflection-*.md` files across disc-1-1 and disc-1-2 (generator, evaluator, documentation for each).

**Common friction points**:

- **disc-1-1 generator**: The split between three Read rounds was unavoidable for the first two (second round depended on files identified by the first), but the third round (handoff templates) could have been batched with the second if `generator/context-references.md` had pre-named the handoff template paths as runtime reads. Suggestion cited: "add them to the context-references runtime-reads list". (`tasks/disc-1-1/handoffs/process-reflection-generator.md:11–12`)
- **disc-1-1 evaluator**: Working-directory prefix (`cd {working-directory} &&`) was omitted from first bash calls because the shell cwd happened to match. Not a failure, but the prompt rule was not followed literally. Suggestion cited: "clarify the substitution value explicitly so agents do not silently omit it". (`tasks/disc-1-1/handoffs/process-reflection-evaluator.md:13–14`)

**Effective patterns**:

- **Parallel Phase 2–4 batching**: The disc-1-1 evaluator reflection notes that ls, rg headings, rg route links, diff, portability rg, git diff+status were all batched into a single parallel message and all succeeded first attempt. (`tasks/disc-1-1/handoffs/process-reflection-evaluator.md:8–9`)
- **Single-hunk diff discipline**: disc-1-2 evaluator observed that the Edit produced a compact single-hunk diff, making scope-containment and qualitative review trivially one-pass. (`tasks/disc-1-2/handoffs/process-reflection-evaluator.md:7–8`)
- **Pre-write `ls` for predecessor artefacts**: disc-1-2 generator's pre-write `ls` for `.frameworks/discovery/routes.md` worked cleanly and is worth preserving as a pattern for any task that writes a link to a predecessor's output. (`tasks/disc-1-2/handoffs/process-reflection-generator.md:9`)
- **Portability grep zero-hit on first run**: Both generators ran a self-directed portability grep before handing off, both found zero hits. Layer-3 (evaluator grep) then confirmed zero hits. Triple-layer enforcement worked as designed in both tasks. (`tasks/disc-1-1/handoffs/generator-result-1.md:33`, `tasks/disc-1-2/handoffs/generator-result-1.md:21`)

**Specific prompt-improvement recommendations**:

1. Expand `generator/context-references.md` runtime-reads list in future markdown-only tasks to include the `.context/praxis/templates/handoff/` paths the generator must read before authoring output (cited in disc-1-1 generator reflection).
2. When prompts reference `{working-directory}`, substitute the literal value at task-creation time rather than leaving the placeholder (cited in disc-1-1 evaluator reflection).

## Template Evolution Analysis

**Per-task customisation comparison**:

- **disc-1-1 manifest** describes three customisations — evaluator adapted for markdown-only deliverable (mechanical phase skipped, pattern-parity + portability-grep phases added); generator prompt embeds layer-1 portability directive with strip-list; static context file carries canonical pattern-source paths. (`tasks/disc-1-1/manifest.yaml:7–10`)
- **disc-1-2 manifest** describes three customisations — evaluator adapted for markdown-only single-file-edit deliverable (same mechanical skip); generator prompt embeds layer-1 portability directive; static context file points at praxis entry and spec problem statement as sources. (`tasks/disc-1-2/manifest.yaml:7–10`)

The two customisation lists are near-structural duplicates. This is a template-evolution signal.

**Plan vs execution**: No deviations recorded in either task's entry in `tasks/index.yaml`. Zero failure counts. No retries. Both tasks passed on iteration 1. The plan matched execution exactly.

**Template-quality signals**:

- Repeated customisation text across both tasks suggests the catalogue should carry markdown-only-deliverable guidance first-class in `evaluator/prompt.md` (or as a sibling `evaluator/prompt-markdown-only.md`), rather than requiring per-task adaptation.
- The portability-grep confirmatory phase is the same shape in both tasks. This is a candidate for a reusable evaluator-phase snippet.
- The three-layered-portability-discipline lesson's three layers all fired as intended (prompt directive + canonical placeholder via praxis cross-reference + evaluator confirmatory grep). The lesson's weight is currently 2 (`repeated`); Phase 1 execution provides the second clean application after the lesson's origin in far-4-1, which is the stated criterion for promotion to weight 3 (`established`).

## Lessons Candidates

1. **`three-layered-portability-discipline` — promote weight 2 → 3**. Criterion from the lesson file: "Promoting from emerging once a second framework or scaffold task in this or a future spec exhibits the same pattern." Phase 1 provides two more clean applications (disc-1-1 and disc-1-2) on a second framework. Promotion to `established` is warranted.

2. **New candidate: "Markdown-only-deliverable evaluator shape"** (category: platform or process). Observation: when a task's validations array is empty because the deliverable is markdown or YAML only, the evaluator's Phase 1 (mechanical) is dead weight and the verification burden shifts to Structural + Pattern-Parity + Portability + Qualitative phases. Both Phase 1 tasks reinvented the same shape. Candidate weight: 1 (emerging — single phase observed). Promote to 2 if Phase 2's seed-question authoring tasks (also markdown-only) repeat the pattern.

3. **New candidate: "Predecessor-artefact existence check before writing a link"** (category: process). Observation: disc-1-2's pre-write `ls .frameworks/discovery/routes.md` caught the case where a link would resolve to a missing file before the Edit landed. Worth codifying as a pattern for any task whose deliverable contains a link to a predecessor's output. Candidate weight: 1 (emerging).

## Template Catalogue Recommendations

1. **Add `evaluator/prompt-markdown-only.md` (or an evaluator-template variant block)** that drops the mechanical-check Phase 1 and substitutes Structural Verification + Pattern-Parity + Portability Grep + Qualitative Review as first-class phases. Both Phase 1 tasks reinvented this exact shape. The current `evaluator/prompt.md` requires per-task adaptation when validations is empty, which is now known to be the case for all markdown-only deliverables.

2. **Expand `generator/context-references.md` runtime-reads block** in the skill-implementation template to explicitly name the handoff template files (`.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`) as required pre-authoring reads. disc-1-1's generator reflection cites this gap.

3. **Document the predecessor-artefact `ls` check** as a snippet in the skill-implementation generator template's "Pre-authoring Checks" section. Any task that writes a link to a file produced by a dependency should verify the link target exists before Edit. disc-1-2's task-creation-result already called this out as a concern; codifying the check as a snippet makes it reusable.

4. **Substitute `{working-directory}` at task-creation time** rather than leaving it as a placeholder in generated prompts. disc-1-1's evaluator reflection cites this — agents silently omit the `cd {working-directory} &&` prefix when the cwd happens to match, which means the prompt rule is not being followed literally even though the outcome is correct.

5. **Promote `three-layered-portability-discipline` weight 2 → 3** in `.context/praxis/lessons/index.yaml`. Two clean applications in Phase 1 on a second framework (discovery) satisfy the lesson's own promotion criterion.

No composition-diagram changes are warranted from this phase.
