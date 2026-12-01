# Review Prompt — df2-2-review: Phase 2 review

You are conducting a phase review of Phase 2 of the discovery-framework-v2 spec. The phase contains a single task, `df2-2-1`, which rewrote `.frameworks/discovery/routes/discovery/SKILL.md` in place — collapsing the v1 three-phase gated five-option orchestrator into the lazy-walk-suggestion shape patterned on praxis `work-next`.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 2-specific verifications layer as an appendix after Section 3.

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

1. **Task index**: Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Phase 2 contains two tasks: `df2-2-1` (the orchestrator-rewrite task) and `df2-2-review` (this review). Note `df2-2-1`'s status, complexity, deviations, and `lessons` field (which prescribes `conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`).

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Filter for sessions whose `task_id` is `df2-2-1`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoff**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/handoffs/task-creation-result.md`. This captures the task author's intent — template selections, prompt design choices, concerns and risks. Use it to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: Read every `df2-2-1/handoffs/generator-result-*.md` and `df2-2-1/handoffs/evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `df2-2-1/handoffs/process-reflection-generator.md` and `df2-2-1/handoffs/process-reflection-evaluator.md` for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md`. If present, this is a re-review — read the prior report to understand what findings were raised; scope the diff to remediation commits.

7. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `df2-2-1` landed) and the phase end (the most recent commit related to Phase 2).

8. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/discovery/routes/discovery/SKILL.md` to see the SKILL's content as it landed. Also `git diff [phase-start-commit]..HEAD -- .context/praxis/specs/discovery-framework-v2/` for the spec-tree changes.

9. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for `conversational-vs-autonomous.md` and `deterministic-dispatch-vs-dynamic-execution.md` (both lessons prescribed to `df2-2-1`).

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

11. **The deliverable**: Read `.frameworks/discovery/routes/discovery/SKILL.md` end-to-end as it now stands. This is the rewritten artefact under review.

12. **The v1 reference (via git)**: Run `git show HEAD~N:.frameworks/discovery/routes/discovery/SKILL.md` (where `HEAD~N` is a commit before the rewrite landed; check git log to find the right depth) to retrieve the pre-rewrite shape for parity comparison.

13. **The praxis analogue**: Read `.frameworks/praxis/routes/work-next/SKILL.md` — the load-once-then-suggest-then-dispatch pattern reference. Verify the new orchestrator honours the analogue at the pattern level.

14. **The Phase 1 SKILL**: Read `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the orchestrator's dispatch target. Cross-reference the orchestrator's dispatch arg shape (`{subject-id} {framework-id}`) against the framework SKILL's frontmatter and Context Loading.

15. **The slash-command dispatch surface**: Read `.claude/skills/discovery.md` if present — confirm it has not been modified in this phase (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion). The deliverable should not touch this file.

16. **The spec**: Read `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements (the orchestrator clause), Acceptance Criteria, Data Models, Assumption Validation Log.

17. **The plan**: Read `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 2's section names the gotchas to verify against.

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for praxis-framework markdown infrastructure work:

- **Structural correctness**: Does the rewritten SKILL match the required H2 spine (Lazy-Walk Suggestion Flow replaces Phase-Gated Orchestration Flow; Per-Option Surfacing Notes deleted; Three-Element Contract heading preserved with reshaped Elements)? Are there zero `Phase N` H3s under the new flow? Are the three Elements (Lazy-Walk Suggestion Priority / Acceptance and Deviation Handling / Between-Framework Handoff) present with the new names?
- **Pattern consistency**: Does the SKILL honour the praxis `work-next` analogue at the pattern level (single-response surfacing of state plus suggestion; user acceptance triggers same-turn dispatch; deviation refreshes the suggestion)? Does it faithfully preserve v1's load-bearing semantics where they survive (Pre-init Refusal single-branch; zero-write boundary; one-subject-per-invocation scope; recommend-then-dispatch discipline against both anti-patterns)?
- **Lazy-context-loading commitment**: The orchestrator's Context Loading must be bounded by responsibility — registry plus per-subject state surface plus single most-recently-modified-artefact content-surface read. It must NOT pre-load any framework definition file or question corpus. The question-ledger read is deleted.
- **Acceptance Validation Log alignment**: Phase 2's evidence supports A2 (registry order + user-deviation-by-naming preserves Phase 2 ordering signal), A3 (single-most-recent content-surface adequacy), and A7 (orchestrator-to-framework-SKILL handoff under lazy-context-loading). Full validation is Phase 6's scope, but Phase 2 provides structural evidence. Confirm A2/A3/A7 remain `Pending` with Phase 2's evidence noted in the progress session.
- **Lesson alignment**: The prescribed lessons `conversational-vs-autonomous` (no subagent dispatch; main-thread single-voice orchestration) and `deterministic-dispatch-vs-dynamic-execution` (slash-command dispatch surface at `.claude/skills/discovery.md` untouched; route-execution logic in the SKILL is the dynamic layer being rewritten) should both be realised structurally. Verify against the generator's claim and against the actual SKILL prose.
- **Prose-over-lists style**: Spot-check the deliverable's adherence to the prose-over-lists convention.

## Task Design Assessment

Compare the task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for the generator's success, or did the generator read v1 files directly without referring to the briefing?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from the generator's process reflection.
3. **Template catalogue usage**: Was `skill-implementation.md` the right generator template, or did the task surface the need for a new variant (e.g., a `rewrite-in-place-to-different-shape.md` pattern for SKILL rewrites that collapse phase-gated flows to suggestion-driven flows)? Was the `prompt-markdown-only.md` evaluator variant appropriate?
4. **Validations accuracy**: The validations array was `[]`. Was that correct, or did the evaluator's S-phase sub-checks surface gaps that a different command set would have caught?

## Process Observations

Read the process reflections from `df2-2-1`'s generator and evaluator. Aggregate friction patterns:

1. **Common friction points**: Issues both agents reported (e.g., path-discovery loops, ambiguous prompt instructions, ripgrep regex-vs-fixed-string confusion).
2. **Effective patterns**: Things that went well (e.g., the static context file pre-empted a discovery round; the predecessor-output runtime-read of df2-1-1's SKILL anchored the dispatch arg shape correctly).
3. **Prompt improvement recommendations**: Specific changes to `generator/prompt.md`, `evaluator/prompt.md`, or `context-references.md` that would reduce friction in future similar tasks. Each recommendation cites the reflection text supporting it.

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For `df2-2-1`:

1. **Load manifest**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named the markdown-only evaluator variant with extended Phase S sub-checks including the new positive-pattern greps (S7 — discovery-framework dispatch target, work-next analogue, slash-command surface, registry). Did the executed evaluator's actual phases match? Were the positive-pattern greps load-bearing?
3. **Template-quality signals**: Read the progress session and the deviations array. Did any deviation cite template limitations?
4. **Pattern analysis**: This is a single-task phase — pattern analysis across tasks is limited. Note any single-task signal that suggests a template gap (e.g., the prompt needed a `rewrite-in-place-collapsing-phase-gates-to-suggestion-flow.md` variant, or the markdown-only evaluator's Phase S needed a sister sub-check for required positive-pattern presence in addition to anti-pattern absence).

## Severity Categories

- **Critical (C)**: Orchestrator is structurally broken (missing required H2 sections; `Phase N` H3s present indicating the suggestion-driven shape was not honoured); deliberate-deletion sweeps return hits on dispatch-instruction patterns naming the four deleted category SKILLs (Phase 5 will remove them; a dispatch instruction surfaced to the user breaks the system); the dispatch target is not `discovery-framework`; the slash-command dispatch surface at `.claude/skills/discovery.md` was modified.
- **High (H)**: Element count off (three Elements not honoured); Element names still match the v1 shape (State Aggregation / Five Decision Options / Surface Options); the registry-shape validator is missing or has warn-and-proceed semantics instead of refuse semantics; the lazy-context-loading commitment is broken (Context Loading pre-loads a framework definition or question corpus); deliberate-deletion sweeps return hits (acknowledge-gate, question-ledger, skip-log, etc.); the `model:` frontmatter changed from `sonnet` to `opus`.
- **Medium (M)**: Pattern inconsistencies (the praxis `work-next` analogue not named in Philosophy and Lifecycle Role; the slash-command dispatch surface not named in Boundaries or What This Route Does NOT Do); the content-surface extraction reads too much (full artefact, multiple artefacts); both acceptance/deviation anti-patterns not explicitly named; A2/A3/A7 not noted in progress session as supporting-evidence-but-not-full-validation.
- **Low (L)**: Style preferences (paragraph length variance from v1 reference); minor optimisations.

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For `df2-2-1`'s prescribed lessons:

### Lesson 1 — `conversational-vs-autonomous` (weight 4, platform)

1. **What was prescribed**: `conversational-vs-autonomous` — the orchestrator runs single-voice in the main conversation thread; no subagent dispatch.
2. **What was self-reported**: Read the progress session's `### Lessons Applied` narrative and the `lessons_applied:` field.
3. **What the SKILL evidence shows**: Read the SKILL's Philosophy and Lifecycle Role, Boundaries, and What This Route Does NOT Do sections. Confirm the discipline is structurally embedded (main-thread single-voice operation; explicit Boundaries "does not spawn sub-agents" assertion; explicit What This Route Does NOT Do clause about dispatching to siblings but not running their work).

### Lesson 2 — `deterministic-dispatch-vs-dynamic-execution` (weight 3, platform)

1. **What was prescribed**: `deterministic-dispatch-vs-dynamic-execution` — the slash-command dispatch surface at `.claude/skills/discovery.md` is the deterministic layer and is untouched in this spec; only the route-execution logic in the SKILL changes.
2. **What was self-reported**: Read the progress session's `### Lessons Applied` narrative.
3. **What the SKILL evidence shows**: Read the SKILL for explicit references to `.claude/skills/discovery.md` and the slash-command dispatch surface being untouched. Confirm `git diff [phase-start]..HEAD -- .claude/skills/discovery.md` is empty.

Flag discrepancies. A lesson claimed as applied but contradicted by the SKILL evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 2 work the relevant commands are markdown-structural (no automated tooling). Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes; SKILL is markdown).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverable" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 2's deliverable is structural-only (a single SKILL.md rewritten in place against a v1 reference and a praxis analogue). Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 2 of discovery-framework-v2, render five appendices under a single `## Phase 2-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Three-Element Contract Conformance

Re-verify the three Elements are present with their renamed scopes (Lazy-Walk Suggestion Priority; Acceptance and Deviation Handling; Between-Framework Handoff). Specifically:

- Element 1's lazy-walk priority lists six steps in order: re-entry candidates → next-pending in current category → first of next category → category-retrospective at category close → synthesise-foundation when all four syntheses present → three-options shape at full corpus close.
- Element 2 names both anti-patterns explicitly: the dispatcher anti-pattern (auto-dispatch on inferred intent before acceptance) and the friction anti-pattern (refusing to dispatch after explicit acceptance). The acceptance/deviation/refinement discipline is explicit.
- Element 3's between-framework handoff reads the just-written artefact's top paragraph and presents a one-line close summary plus the next suggestion in the same response. Both the category-close case (next suggestion is `category-retrospective`) and the full-corpus-close case (three-options shape) are named.

### Appendix B — Deliberate-Deletion Sweep Verification

Independently re-run the deliberate-deletion sweeps the evaluator's Phase S already exercised — this is the reviewer's backstop. All commands must return zero hits.

```
cd /data/projects/wp-component-editor/ && rg -F 'Per-Option Surfacing Notes' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-with-reason' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Five Decision Options' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Wait for the user to acknowledge' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nE '^### Phase [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-identity' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-positioning' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-audience' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-messaging' .frameworks/discovery/routes/discovery/SKILL.md
```

The semantic is **anti-pattern grep (presence is a finding)**. Hits are Critical or High depending on which surface leaked. A surviving `### Phase N` H3 or a surviving `Invoke \`discovery-{category}\`` dispatch instruction is Critical (downstream phases depend on these surfaces being absent).

### Appendix C — Lazy-Context-Loading Commitment

Read the SKILL's Context Loading section. Verify the loads are bounded by responsibility. The acceptable shape:

- Subject id (positional argument, or list-and-ask if absent)
- Existence probe for `.context/discovery/` (Pre-init Refusal gate)
- Framework registry read (single read of `index.yaml`)
- Registry-shape validator pass (refuses on malformed input)
- Per-subject state surface reads (sessions glob, syntheses listing, foundation existence check)
- Content-surface extraction — single most-recently-modified artefact, top prose paragraph, sentence-bound excerpt
- Optional preferences read

A read of any framework definition file at `.context/discovery/frameworks/{framework-id}.md` (which is the framework SKILL's responsibility on dispatch), a read of any question corpus under `.context/discovery/questions/`, a per-category content-surface extraction (multiple artefacts read), or a `question-ledger.yaml` read are findings (the lazy-context-loading commitment is broken).

### Appendix D — Slash-Command Dispatch Surface Untouched

Run `git diff [phase-start]..HEAD -- .claude/skills/discovery.md`. The diff must be empty — the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion is that the slash-command dispatch surface is untouched in this spec. A non-empty diff is a Critical finding (the wrong layer was modified).

Additionally, confirm the SKILL prose at `.frameworks/discovery/routes/discovery/SKILL.md` names `.claude/skills/discovery.md` as the deterministic dispatch layer that is not part of this rewrite's scope. Absence of this naming is a Medium finding (the lesson was prescribed but not structurally realised in prose).

### Appendix E — Acceptance Criteria A2/A3/A7 Supporting Evidence

Walk the spec's Assumption Validation Log rows A2, A3, and A7:

- **A2** ("The registry order plus user-deviation-by-naming preserves the facilitation signal that v1's Phase 2 ordering gate carried"). Phase 2's evidence: the v1 Phase 2 ordering gate is deleted; the lazy-walk priority uses registry order as the dispatch ordering signal; user-deviation-by-naming is explicit in Element 2. Status should remain `Pending` — full validation is Phase 6 (fresh-subject behavioural run).
- **A3** ("Single-most-recent artefact content-surface is enough for re-entry grounding"). Phase 2's evidence: Context Loading reads exactly one artefact (the most-recently-modified); content-surface extraction is sentence-bound; not a per-category set. Status should remain `Pending` — full validation is Phase 6 (wp-component-editor re-entry run).
- **A7** ("Lazy context loading at each layer's bounded read scope produces a working orchestrator-to-framework-SKILL handoff under real session conditions"). Phase 2's evidence: orchestrator Context Loading is bounded (registry + state surface + single content-surface); no framework definition or question corpus pre-loaded. Status should remain `Pending` — full validation is Phase 6 (fresh-subject and post-completion-subject behavioural runs).

Confirm the documentation step's progress session for `df2-2-1` noted A2/A3/A7 supporting evidence under the "Assumption Log audit" notes block. If the documentation step silently advanced A2/A3/A7 to `Confirmed` based on Phase 2's structural evidence alone, flag as a Medium finding — the validation window is Phase 6, not Phase 2.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Orchestrator rewrite is structurally sound. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 3 dispatches. The per-category guidance files in Phase 3 are independent of the orchestrator, but Phases 4 (sweep) and 5 (category SKILL deletion + routes.md rewrite) depend on the orchestrator's dispatch target having been correctly switched from the four category SKILLs to `discovery-framework`; finding gaps must close before those phases dispatch.
- **BLOCK**: Critical issues that undermine the spec's structural goals. Mark `df2-2-1` as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`. Examples: the dispatch target is still one of the four deleted category SKILLs; the slash-command dispatch surface at `.claude/skills/discovery.md` was modified.

## Output Format

Save the report to `.context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md`. If a previous review exists, save to `.../phase-2-re-review.md` instead.

```markdown
# Code Review: discovery-framework-v2 - Phase 2: Rewrite discovery orchestrator SKILL

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/routes/discovery/SKILL.md | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverable |
| Lint | N/A | markdown-only deliverable |
| Tests | N/A | markdown-only deliverable |
| Build | N/A | markdown-only deliverable |

## What's Good
[Positive aspects — faithful collapse of phase-gated to suggestion-driven, clean deletions, work-next analogue honoured, etc.]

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
[conversational-vs-autonomous + deterministic-dispatch-vs-dynamic-execution prescription assessment for df2-2-1]

### Suggested Actions
[new lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[df2-2-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-2-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[single-task phase — note any single-task signals suggesting template gaps; in particular, note whether a rewrite-in-place-collapsing-phase-gates-to-suggestion-flow.md variant emerged as a recurring need]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 2-Specific Analyses

### Appendix A — Three-Element Contract Conformance
[verification outcome]

### Appendix B — Deliberate-Deletion Sweep Verification
[fourteen greps' outcomes]

### Appendix C — Lazy-Context-Loading Commitment
[Context Loading inspection outcome]

### Appendix D — Slash-Command Dispatch Surface Untouched
[.claude/skills/discovery.md diff + naming in SKILL prose]

### Appendix E — Acceptance Criteria A2/A3/A7 Supporting Evidence
[A2/A3/A7 row status assessment]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the five appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
