# Review Prompt — df2-3-review: Phase 3 review

You are conducting a phase review of Phase 3 of the discovery-framework-v2 spec. The phase contains a single implementation task, `df2-3-1`, which authored eight new markdown guidance files as four byte-identical pairs: a portable template half at `.frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md` (init will scaffold these into new projects at Phase 5) and a corpus placement at `.context/discovery/categories/{cat}.md` (this project's already-bootstrapped corpus). Each file extracts a `## Character` paragraph from the corresponding v1 category SKILL's Philosophy and Lifecycle Role section and a `## Default ordering` paragraph from the v1 SKILL's Phase 2 Framework Filter and Ordering rationale, with frameworks named in registry order.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 3-specific verifications layer as an appendix after Section 3.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.

## The Three-Section Spine — Non-Negotiable

The review report has three equally prominent sections, in this order, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, selection-guidance updates)

A review that emits only Section 1, or collapses Section 2 and Section 3 into a footer, has missed the spine and must be redone. Honour the scaffold verbatim.

## Pre-Spine Headers — Also Non-Negotiable

Before Section 1, the report carries four headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`. Skipping them is a format violation. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), not a continuous `F-1` scheme.

## Sub-Header Enforcement Inside Sections 2 and 3

Section 2 must have two sub-headers: `### Prescribed vs Applied Analysis` and `### Suggested Actions`. Section 3 must have four sub-headers: `### Task Design Assessment`, `### Manifest Summary` (with the table), `### Pattern Observations`, `### Specific Recommendations`.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Phase 3 contains two tasks: `df2-3-1` (the implementation task) and `df2-3-review` (this review). Note `df2-3-1`'s status, complexity, deviations, and `lessons` field (empty — no lessons were prescribed for this task).

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Filter for sessions whose `task_id` is `df2-3-1`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoff**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-3-1/handoffs/task-creation-result.md`. This captures the task author's intent — template selections, prompt design choices, concerns and risks. Use it to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: Read every `df2-3-1/handoffs/generator-result-*.md` and `df2-3-1/handoffs/evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `df2-3-1/handoffs/process-reflection-generator.md` and `df2-3-1/handoffs/process-reflection-evaluator.md` for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/discovery-framework-v2/reviews/phase-3-review.md`. If present, this is a re-review — read the prior report to understand what findings were raised; scope the diff to remediation commits.

7. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `df2-3-1` landed) and the phase end (the most recent commit related to Phase 3).

8. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/discovery/templates/categories/ .context/discovery/categories/` to see the eight new files. Also `git diff [phase-start-commit]..HEAD -- .context/praxis/specs/discovery-framework-v2/` for the spec-tree changes.

9. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Phase 3's tasks have no prescribed lessons, so detail-file reads are not strictly required — but skim summaries for any cross-cutting discipline (refactors-replace, three-layered-portability-discipline) that may be relevant to assessing the deliverable.

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

11. **The deliverables**: Read all eight new files end-to-end:
    - `.frameworks/discovery/templates/categories/identity.md`
    - `.frameworks/discovery/templates/categories/positioning.md`
    - `.frameworks/discovery/templates/categories/audience.md`
    - `.frameworks/discovery/templates/categories/messaging.md`
    - `.context/discovery/categories/identity.md`
    - `.context/discovery/categories/positioning.md`
    - `.context/discovery/categories/audience.md`
    - `.context/discovery/categories/messaging.md`

12. **The v1 source SKILLs**: Read the Philosophy and Lifecycle Role section and the Phase 2 Framework Filter and Ordering section of each:
    - `.frameworks/discovery/routes/discovery-identity/SKILL.md` (lines ~12–20 for Philosophy; ~65–75 for Phase 2)
    - `.frameworks/discovery/routes/discovery-positioning/SKILL.md` (equivalent sections)
    - `.frameworks/discovery/routes/discovery-audience/SKILL.md` (lines ~12–20; ~68–75 — note line 18's substantive category-specific paragraph)
    - `.frameworks/discovery/routes/discovery-messaging/SKILL.md` (equivalent sections)
    These are the substance the new files extracted from; Phase P's parity audit reads them as the source of truth.

13. **The framework registry**: Read `.context/discovery/frameworks/index.yaml` for registry order. Each category's frameworks must appear in registry order in the new files' Default ordering paragraphs.

14. **The communication-style reference**: Read `.frameworks/discovery/references/communication-style.md` — the prose-over-lists convention applies to the new files.

15. **The spec**: Read `.context/praxis/specs/discovery-framework-v2/spec.md` — the Requirements paragraph naming per-category guidance file structure, the Data Models section's entry for `.context/discovery/categories/{cat}.md`, the Acceptance Criteria clause for the four per-category guidance files, the Assumption Validation Log row A5.

16. **The plan**: Read `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 3's section names the per-category source-extraction notes and the Gotchas.

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for static markdown data-file authoring:

- **Structural correctness**: Do all eight files exist at the exact paths? Does each carry an H1 with the category name capitalised and the two H2 headings `## Character` and `## Default ordering` at exact spellings? Are there any additional H2 sections beyond the two prescribed? Are the file-pair byte-identity contracts honoured (each template-half file is byte-identical with its context-half partner)?
- **Verbatim-extraction faithfulness**: Do the Character paragraphs preserve the v1 source SKILLs' Philosophy and Lifecycle Role substance? Do the Default ordering paragraphs preserve the v1 Phase 2 ordering rationales? Are naturalising edits (where v1's self-references "this skill", "the workshop", "Phase 3" needed adjustment for standalone-guidance context) appropriate — preserving substance, only adjusting phrasing? Has the generator manufactured substance v1 did not carry? The audience-category v1 paragraph at line 18 ("Audience conversations tend to oscillate between abstraction and specificity") is the canonical positive case — verify its substance reaches the new audience file.
- **Registry-order conformance**: For each category, does the Default ordering paragraph name the frameworks in registry order (per `.context/discovery/frameworks/index.yaml`)? If a v1 SKILL's Phase 2 paragraph named frameworks in a different order, did the generator apply the registry-order substitution rule and document the divergence?
- **Communication-style adherence**: Does the prose follow the prose-over-lists convention? Are there any bullets, numbered lists, or excessive bold/italics inside the Character or Default ordering sections? The contract is single prose paragraphs per H2 section.
- **Scope containment**: Did the work touch only the eight new files and the task-folder bookkeeping artefacts? Were the four v1 source SKILLs left untouched? Was the framework registry left untouched? Were any subject artefacts under `.context/discovery/subjects/` touched (they should not be)?
- **Lesson alignment**: Phase 3 has no prescribed lessons. The Section 2 outcome is most likely "no new lessons recommended" with rationale — but the review should still surface any lesson candidates that emerge from observed friction or recurring patterns.
- **A5 Assumption-Validation-Log alignment**: A5 ("The per-category guidance file's Character + Default ordering paragraphs preserve enough coaching value to replace the per-category SKILL content") is the row most likely affected by Phase 3. The spec names Phase 6 user review as the validation method. Confirm A5 remains `Pending` after Phase 3 — Phase 3's evidence is structural parity (necessary), not coaching-value preservation (which requires Phase 6 user review against memory of the deleted category SKILLs). If the documentation step silently advanced A5 to `Confirmed` based on Phase 3's structural evidence alone, flag as a Medium finding.

## Task Design Assessment

Compare the task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Was the static `generator/extraction-targets.md` file load-bearing for the generator's success, or did the generator read v1 files directly without referring to the briefing?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from the generator's process reflection. Common candidate issues: the naturalising-edit/verbatim-extraction line being judgment-bound; v1 SKILL Philosophy sections lacking category-specific substance; framework registry order matching v1's Phase 2 paragraph ordering or diverging from it.
3. **Template catalogue usage**: Was `generator/general.md` the right generator template, or did the task surface the need for a new variant (e.g., a `generator/static-data-extraction.md` pattern for tasks whose deliverable is markdown data files extracted verbatim from a source corpus)? Was the `prompt-markdown-only.md` evaluator variant appropriate? Was the split Phase Po treatment (run against template half; skip with documented rationale against context half due to byte-identity) a one-off or a generalisable pattern?
4. **Validations accuracy**: The validations array was `[]`. Was that correct, or did the evaluator's S-phase sub-checks surface gaps that a different command set would have caught?

## Process Observations

Read the process reflections from `df2-3-1`'s generator and evaluator. Aggregate friction patterns:

1. **Common friction points**: Issues both agents reported (e.g., path-discovery loops, judgment-bound naturalising-edit decisions, registry-order verification round-trips).
2. **Effective patterns**: Things that went well (e.g., the static extraction-targets file pre-empted a discovery round; the seven-step pre-publish self-verification caught contractual gaps before the evaluator).
3. **Prompt improvement recommendations**: Specific changes to `generator/prompt.md`, `evaluator/prompt.md`, or `generator/extraction-targets.md` that would reduce friction in future similar tasks. Each recommendation cites the reflection text supporting it.

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For `df2-3-1`:

1. **Load manifest**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-3-1/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named `general.md` as the generator template and the markdown-only evaluator variant with a split Phase Po treatment. Did the executed evaluator's actual phases match? Were the Phase P parity sub-checks load-bearing?
3. **Template-quality signals**: Read the progress session and the deviations array. Did any deviation cite template limitations? Did the split Phase Po pattern (run against portable seed; skip against byte-identical corpus copy) emerge as a generalisable pattern worth codifying?
4. **Pattern analysis**: This is a single-task phase — pattern analysis across tasks is limited. Note any single-task signal that suggests a template gap, in particular: a `generator/static-data-extraction.md` variant for verbatim-extraction tasks; an evaluator extension prescribing the byte-identity-pair audit pattern; selection guidance clarifying when `general.md` fits static-data authoring vs other small markdown deliverables.

## Severity Categories

- **Critical (C)**: Eight-file presence broken (any of the eight new files missing or at the wrong path); byte-identity contract broken (a `diff` between template and context halves of any pair produces non-empty output, meaning Phase 5's init scaffold would propagate drift into new projects); H1 or H2 spine broken in any file (missing `# {Category}`, missing `## Character`, missing `## Default ordering`); any of the four v1 category SKILL names (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) referenced inside the new files (re-introduces the surface the spec is removing).
- **High (H)**: Substantive content manufactured beyond v1 (the generator added framing v1 did not carry); registry-order conformance broken (Default ordering paragraph names frameworks in a non-registry order without rationale); framework names misspelled (e.g., `Ikigai` capitalised when the registry has `ikigai`); the four v1 source SKILLs modified (they are deleted in Phase 5, not in Phase 3); the framework registry modified (the registry is source-of-truth, not a fix surface).
- **Medium (M)**: Pattern inconsistencies (paragraph length variance ±50% from v1 source rationale); communication-style violations (bullets or numbered lists inside Character or Default ordering sections); A5 prematurely advanced to `Confirmed` on Phase 3 structural evidence alone (Phase 6 is the validation window); the per-category coaching value feels thin in a category where v1's Philosophy section did carry substance and the new file paraphrased it lossily.
- **Low (L)**: Style preferences (paragraph flow); minor optimisations.

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

Phase 3 has no prescribed lessons for `df2-3-1`. The Section 2 outcome should default to "no new lessons recommended" with rationale, unless the review surfaces lesson candidates from observed friction. Common Phase 3 candidates would be:

- A new lesson capturing the verbatim-extraction-with-naturalising-edits discipline if the friction is generalisable (e.g., a `verbatim-extraction-discipline` lesson).
- A new lesson capturing the file-pair byte-identity contract pattern (template + corpus copy) if the split-Phase-Po treatment generalises beyond this single task.

Flag any unprescribed-but-clearly-violated lesson as a Section 2 finding. The most likely candidate is `refactors-replace` — if the generator carried v1 SKILL prose with the SKILL-name self-references intact (rather than scrubbing them per the deletion list), that is a `refactors-replace` violation (retaining v1's surface alongside the v2 deliverable). Phase S7 of the evaluator should have caught this — confirm the evaluator's Phase S7 sweep returned zero hits.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 3 work the relevant commands are markdown-structural (no automated tooling). Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes; deliverable is markdown).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverable" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 3's deliverable is structural-only (eight new markdown data files extracted from four v1 source SKILLs). Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 3 of discovery-framework-v2, render four appendices under a single `## Phase 3-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Eight-File Presence and Byte-Identity Audit

Independently re-verify all eight files exist and each pair is byte-identical — this is the reviewer's backstop on the load-bearing structural contract.

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/categories/identity.md .frameworks/discovery/templates/categories/positioning.md .frameworks/discovery/templates/categories/audience.md .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/identity.md .context/discovery/categories/positioning.md .context/discovery/categories/audience.md .context/discovery/categories/messaging.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md
```

The `ls` must return all eight paths without error. Each `diff` must produce zero output. Any deviation is a Critical finding — Phase 5's init scaffold propagates the template half into new projects, and drift would seed broken state.

### Appendix B — H1/H2 Spine and Anti-Pattern Sweep

Re-run the evaluator's structural sweeps as the reviewer's backstop. The semantic is **verbatim grep auditability (absence is a finding)** for the H1/H2 spine and **anti-pattern grep (presence is a finding)** for the deletion sweeps.

```
cd /data/projects/wp-component-editor/ && rg -n '^# Identity$' .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
cd /data/projects/wp-component-editor/ && rg -n '^# Positioning$' .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md
cd /data/projects/wp-component-editor/ && rg -n '^# Audience$' .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md
cd /data/projects/wp-component-editor/ && rg -n '^# Messaging$' .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md
cd /data/projects/wp-component-editor/ && rg -n '^## Character$' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^## Default ordering$' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-identity' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-positioning' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-audience' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-messaging' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^[*-] ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^[0-9]+\. ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected hit counts: H1 greps each return two (one per pair); `## Character` and `## Default ordering` greps each return eight; the total `## ` grep returns exactly sixteen (no extra H2 sections); SKILL-name greps return zero; bullet/numbered-list greps return zero. Any deviation is a Critical (spine broken) or High (SKILL-name leak) finding depending on the surface affected.

### Appendix C — Verbatim-Extraction Parity Audit

For each category, open the v1 source SKILL and the new file side by side. Audit:

- **Character paragraph parity**: Does the new file's `## Character` paragraph carry the v1 source's category-specific coaching substance? Reference the v1 Philosophy and Lifecycle Role section.
  - For audience: the v1 paragraph at line 18 of `discovery-audience/SKILL.md` ("Audience conversations tend to oscillate between abstraction and specificity …") is the canonical positive case. Verify the substance reaches the new audience file.
  - For identity, positioning, messaging: if v1's Philosophy section is generic (the long-arc-accretion and read-narrowly-write-narrowly meta-paragraphs apply across categories without category-specific substance), the new file's Character paragraph is correspondingly thin. This is faithful preservation, not a finding. A new file that manufactures category-specific substance v1 did not carry is a High finding.
- **Default ordering paragraph parity**: Does the new file's `## Default ordering` paragraph carry the v1 source's Phase 2 ordering rationale? The frameworks should be named in registry order (read `.context/discovery/frameworks/index.yaml`); the rationale should describe which framework opens the category and why, how each subsequent framework builds on the previous one, what the final framework anchors.
- **Naturalising-edit appropriateness**: V1's self-references ("this skill facilitates", "the workshop's posture", "Phase 3's per-framework loop") were edited to read naturally as standalone guidance. Confirm the edits preserve substance — they adjust phrasing only. Substantive rewrites "for clarity" or "for better flow" are a High finding regardless of whether the result reads well — the discipline is substance preservation, not improvement.

### Appendix D — A5 Assumption-Validation-Log Supporting Evidence

Walk the spec's Assumption Validation Log row A5: "The per-category guidance file's Character + Default ordering paragraphs preserve enough coaching value to replace the per-category SKILL content". The spec's `Validation Method` for A5 is "Read the four authored guidance files; user-reviewed against memory of the deleted category SKILLs' content" — explicitly Phase 6, not Phase 3.

Phase 3's evidence is structural parity (the new files carry v1's substance per the verbatim-extraction discipline). This is a necessary precondition for A5 but is not the validation itself; the validation is Phase 6's user review.

Confirm A5's row in the spec.md table still reads `Pending` (or has been refined to a "Phase 3 structural parity met; Phase 6 user review pending" intermediate state if the documentation step chose to record the supporting evidence on the row without advancing it to Confirmed). If the documentation step silently advanced A5 to `Confirmed` based on Phase 3 evidence alone, that is a Medium finding — the validation window is Phase 6.

If A5 remains `Pending` (or refined) with Phase 3's structural evidence cited under `Validation Method` or in the documentation handoff's `Assumption Log audit` notes block, that is the correct disposition.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 3 deliverable is structurally sound. The eight files are present, byte-identical pair-wise, follow the H1/H2 spine, carry v1 substance faithfully, and respect registry order. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 4 sweep and Phase 5 init scaffolding dispatch. Phase 5's init update specifically copies the four template-half files into new projects; any structural or content gap propagates. Findings must close before those phases dispatch.
- **BLOCK**: Critical issues that undermine the spec's structural goals. Mark `df2-3-1` as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`. Examples: a file missing or at the wrong path (Phase 5 init scaffold cannot copy a non-existent file); pair byte-identity broken (init's scaffolded template-half copy would not match the working corpus); v1 SKILL names referenced inside the new files (re-seeds the surface the spec is removing in Phase 5).

## Output Format

Save the report to `.context/praxis/specs/discovery-framework-v2/reviews/phase-3-review.md`. If a previous review exists, save to `.../phase-3-re-review.md` instead.

```markdown
# Code Review: discovery-framework-v2 - Phase 3: Author per-category guidance files

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/templates/categories/identity.md | +N | PASS/WARN/FAIL |
| .frameworks/discovery/templates/categories/positioning.md | +N | PASS/WARN/FAIL |
| .frameworks/discovery/templates/categories/audience.md | +N | PASS/WARN/FAIL |
| .frameworks/discovery/templates/categories/messaging.md | +N | PASS/WARN/FAIL |
| .context/discovery/categories/identity.md | +N | PASS/WARN/FAIL |
| .context/discovery/categories/positioning.md | +N | PASS/WARN/FAIL |
| .context/discovery/categories/audience.md | +N | PASS/WARN/FAIL |
| .context/discovery/categories/messaging.md | +N | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverable |
| Lint | N/A | markdown-only deliverable |
| Tests | N/A | markdown-only deliverable |
| Build | N/A | markdown-only deliverable |

## What's Good
[Positive aspects — faithful extraction, byte-identical pairs, communication-style adherence, etc.]

---

## Section 1: Code Findings

### Critical (C)
[or "None"]

### High (H)
[or "None"]

### Medium (M)
[or "None"]

### Low (L)
[or "None"]

### Process Observations

#### Common Friction Points
[from process reflections]

#### Effective Patterns
[from process reflections]

#### Prompt Improvement Recommendations
[specific changes with reflection citations]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[Phase 3 has no prescribed lessons; assess any unprescribed-but-clearly-violated or unprescribed-but-could-have-helped patterns]

### Suggested Actions
[new lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[df2-3-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-3-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[single-task phase — note any single-task signals suggesting template gaps; in particular, note whether a generator/static-data-extraction.md variant emerged as a recurring need, and whether the split-Phase-Po treatment (run against portable seed; skip against byte-identical corpus copy) generalises]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 3-Specific Analyses

### Appendix A — Eight-File Presence and Byte-Identity Audit
[ls and diff outcomes]

### Appendix B — H1/H2 Spine and Anti-Pattern Sweep
[verbatim grep counts and anti-pattern grep outcomes]

### Appendix C — Verbatim-Extraction Parity Audit
[per-category Character and Default ordering parity assessment]

### Appendix D — A5 Assumption-Validation-Log Supporting Evidence
[A5 row status assessment]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
