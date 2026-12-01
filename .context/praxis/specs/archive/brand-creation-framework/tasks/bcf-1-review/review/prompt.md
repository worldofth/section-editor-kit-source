# Review Prompt — bcf-1-review: Phase 1 review

You are conducting a phase review of Phase 1 of the brand-creation-framework spec. The phase contains three implementation tasks: `bcf-1-1` (dispatch SKILL + routes catalogue + README + communication-style), `bcf-1-2` (three category template files), and `bcf-1-3` (init route SKILL with substantial inline scaffold content). After Phase 1 closes, `/brand` returns the catalogue, `/brand init {subject-id}` is dispatchable, and the `init` route scaffolds a fresh `.context/brand/` tree (refusing if the discovery foundation is absent).

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 1-specific verifications layer as four appendices after Section 3.

## TL;DR — Three Load-Bearing Verifications

This review is long. The three load-bearing verifications you must execute, in priority order, are:

1. **Cross-task framework registry consistency** — bcf-1-2's three category templates and bcf-1-3's File 1 framework registry must agree on the 24 framework ids AND their category assignments. A `naming` listed under verbal in bcf-1-2 but under `category: visual` in bcf-1-3 is a Critical finding. Appendix B is the dedicated audit.

2. **Cross-source schema parity at File 2** — bcf-1-3's session-template YAML appendix (File 2 of 8) must mirror the spec's Data Models / Session artefact section byte-for-byte across six keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. The pin sentence ("This schema mirrors…") must be present. Appendix C is the dedicated audit.

3. **Foundation-refusal ordering** — bcf-1-3's Step 1 (foundation refusal) must precede Step 2 (idempotence check). The project plan Gotchas section pins this ordering. Verify by line-number comparison; covered structurally in the Analysis Dimensions section and operationally in Appendix B's sibling checks.

The four appendices (Dispatch Surface Conformance / Category-Template-vs-Init Registry / Cross-Source Schema Parity / Acceptance Criteria Closure) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation. Read the full Context Loading Procedure and Analysis Dimensions below; the TL;DR is for navigation, not a substitute.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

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

1. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 1 contains four tasks: the three implementation tasks (`bcf-1-1`, `bcf-1-2`, `bcf-1-3`) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field.

2. **Progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is one of the three implementation tasks. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each implementation task, read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent — template selections, prompt design choices, concerns and risks. Use them to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each implementation task's `handoffs/` directory for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-1-review.md` and `phase-1-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation). Read the previous report to understand what findings were raised; scope the diff to remediation commits.

7. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `bcf-1-1` landed) and the phase end (the most recent commit related to Phase 1).

8. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/ .claude/skills/brand/ .context/praxis/specs/brand-creation-framework/` to see the phase's content as it landed.

9. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for the three prescribed lessons: `conversational-vs-autonomous.md`, `deterministic-dispatch-vs-dynamic-execution.md`, `cross-source-schema-parity.md`.

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

11. **The four deliverables**: Read each end-to-end:
    - `.claude/skills/brand/SKILL.md` (bcf-1-1)
    - `.frameworks/brand/routes.md` (bcf-1-1)
    - `.frameworks/brand/docs/README.md` (bcf-1-1)
    - `.frameworks/brand/references/communication-style.md` (bcf-1-1)
    - `.frameworks/brand/templates/categories/verbal.md` (bcf-1-2)
    - `.frameworks/brand/templates/categories/visual.md` (bcf-1-2)
    - `.frameworks/brand/templates/categories/system.md` (bcf-1-2)
    - `.frameworks/brand/routes/init/SKILL.md` (bcf-1-3)

12. **The v1 references**: Read `.frameworks/discovery/routes/init/SKILL.md` (the canonical init reference), `.claude/skills/discovery/SKILL.md` (the canonical dispatch reference), `.frameworks/discovery/routes.md`, `.frameworks/discovery/docs/README.md`, `.frameworks/discovery/templates/categories/identity.md` for shape-parity comparison.

13. **The spec**: Read `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements (Routes / Workshop categories / Cross-cutting framework requirements), Acceptance Criteria (AC2 / AC3 / AC9 are Phase 1's load-bearing criteria), Data Models (Session artefact / Framework definition / Question corpus), Assumption Validation Log (A1 / A2 / A10 are touched by Phase 1's evidence).

14. **The plan**: Read `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1's section names each task's gotchas to verify against (especially the foundation-check-first ordering and the cross-source schema parity requirement at File 2).

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for Phase 1's bootstrap-infrastructure work:

- **Structural correctness across three deliverable surfaces**: Does each deliverable match the required shape? Dispatch SKILL has three H2s plus the boundary block; routes.md has eight H3 route entries grouped under five H2 lifecycle headers; the three category templates each have H1 plus Character plus Default ordering; init SKILL has five Steps with foundation refusal as Step 1, eight inline files, three recursive copies.
- **Cross-task framework registry consistency**: bcf-1-2's three category templates collectively enumerate 24 framework ids in their Default ordering paragraphs (9 + 9 + 6). bcf-1-3's File 1 framework registry enumerates the same 24 ids with their categories. The same 24 ids appear in the spec's Requirements section. Cross-check all three sources for byte-for-byte parity on framework ids and category assignments. A category mismatch (e.g., `naming` listed under verbal in one source and under visual in another) is a Critical finding.
- **Cross-source schema parity at File 2**: bcf-1-3's File 2 (session template) YAML appendix carries six keys (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`). Verify each key appears verbatim in both the SKILL's File 2 inline block and the spec's Data Models / Session artefact section. Verify the pin sentence ("This schema mirrors…") is present.
- **Foundation-refusal ordering**: bcf-1-3's Step 1 (foundation refusal) must precede Step 2 (idempotence check). Verify by line-number ordering in the SKILL.
- **Communication-style byte-identity**: bcf-1-1's `communication-style.md` must be byte-identical to discovery's. Run `diff`.
- **Lesson application**: bcf-1-1 was prescribed `conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`; bcf-1-3 was prescribed `conversational-vs-autonomous` and `cross-source-schema-parity`. Verify against the generator handoffs and against the code evidence.
- **Assumption Validation Log alignment**: Phase 1's evidence supports A1 (24 framework count), A2 (no category-conditional branching), A10 (lazy context loading). Full validation is Phases 5 through 7's scope; Phase 1 provides structural supporting evidence. Confirm A1 / A2 / A10 remain Pending with this phase's evidence noted in the progress sessions.
- **Prose-over-lists style**: The four deliverables plus the init SKILL should adhere to the prose-over-lists convention (which the communication-style reference codifies). Genuine enumerable surfaces (the SKILL's numbered steps, the registry YAML, the verification table, the route catalogue H3 entries) are exempt.

## Task Design Assessment

Compare each implementation task's task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for each generator's success, or did the generators read predecessor files directly without referring to the briefing?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from each task's process reflections.
3. **Template catalogue usage**: Was `skill-implementation.md` the right generator template for bcf-1-1 and bcf-1-3? Was `general.md` the right template for bcf-1-2? Was `prompt-markdown-only.md` the right evaluator variant across all three?
4. **Validations accuracy**: All three tasks have `validations: []`. Was that correct, or did any task's evaluator phase surface gaps that a different command set would have caught?

## Process Observations

Read the process reflections from all three implementation tasks' generator and evaluator runs. Aggregate friction patterns:

1. **Common friction points**: Issues multiple agents reported across different tasks (e.g., path-discovery loops, ambiguous prompt instructions, predecessor handoff search friction).
2. **Effective patterns**: Things that consistently went well across the three tasks (e.g., the static context file pre-empted discovery rounds; the per-deliverable verbatim grep sweeps caught issues at generator self-check time).
3. **Prompt improvement recommendations**: Specific changes that would reduce friction in future similar tasks. Each recommendation cites the reflection text supporting it.

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For each implementation task:

1. **Load manifest**: Read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named the markdown-only evaluator variant with extended Phase S sub-checks per task. Did the executed evaluator's actual phases match? Were the verbatim-grep sweeps load-bearing?
3. **Template-quality signals**: Read each progress session and the deviations arrays. Did any deviation cite template limitations?
4. **Pattern analysis**: Are there recurring patterns across the three tasks suggesting a template gap? For example: did all three tasks adapt `prompt-markdown-only.md` in similar ways that suggest a new variant? Did the cross-source schema parity discipline benefit from explicit template support that doesn't yet exist?

## Severity Categories

- **Critical (C)**: A deliverable is structurally broken (missing required H2 sections; the dispatch SKILL cannot be invoked; the init route's Step 1 foundation refusal is absent or runs after the idempotence check; the framework registry is missing one or more framework ids; cross-source schema parity is broken at File 2). These break Phase 2's ability to dispatch into the framework.
- **High (H)**: Pattern inconsistencies that propagate downstream (category assignment mismatch between bcf-1-2 and bcf-1-3's registry; missing trigger-phrase clause in a routes.md entry; missing pin sentence in init File 2; communication-style drift from discovery's source).
- **Medium (M)**: Pattern inconsistencies that don't propagate but worth addressing (gate phrasing drift; refusal message missing the recovery path; framework category-template Character paragraph misframing).
- **Low (L)**: Style preferences (paragraph length variance from discovery references); minor optimisations.

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For each implementation task's prescribed lessons, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array.
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the deliverable evidence shows**: The actual content of the deliverable files.

For `bcf-1-1`'s lessons (`conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`):
- `conversational-vs-autonomous`: Verify that `routes.md`'s H3 entries describe each route's character honestly (the conversational routes vs the mechanical routes are distinguished, not all painted as conversational).
- `deterministic-dispatch-vs-dynamic-execution`: Verify that the dispatch SKILL's three-bullet boundary block is present verbatim ("Do not preload additional context. Do not summarise the route file. Do not insert clarifying questions between dispatch and route execution.").

For `bcf-1-3`'s lessons (`conversational-vs-autonomous`, `cross-source-schema-parity`):
- `conversational-vs-autonomous`: Verify the init SKILL prose reads as deterministic scaffolding (no dialogue surfaces, no "if the user wants…").
- `cross-source-schema-parity`: Verify File 2's six YAML appendix keys appear in both the SKILL and the spec, and the pin sentence is present.

Flag discrepancies. A lesson claimed as applied but contradicted by the evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 1 work the deliverables are markdown / YAML / skill prose only. Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverables" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 1's deliverables span three implementation tasks producing dispatch infrastructure, category templates, and an init route. Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 1 of brand-creation-framework, render four appendices under a single `## Phase 1-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Dispatch Surface Conformance

Verify the dispatch surface (bcf-1-1's deliverables) is operational:

1. The dispatch SKILL at `.claude/skills/brand/SKILL.md` has the three-bullet boundary block (verbatim grep):
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'Do not preload additional context.' .claude/skills/brand/SKILL.md
   cd /data/projects/wp-component-editor/ && rg -F 'Do not summarise the route file.' .claude/skills/brand/SKILL.md
   cd /data/projects/wp-component-editor/ && rg -F 'Do not insert clarifying questions between dispatch and route execution.' .claude/skills/brand/SKILL.md
   ```
2. `routes.md` enumerates exactly eight H3 entries with the correct slugs:
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^### ' .frameworks/brand/routes.md
   ```
   The slugs (from each `### [slug](routes/slug/SKILL.md)` line) must be exactly: `init`, `brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`.
3. The communication-style reference is byte-identical to discovery's:
   ```
   cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md
   ```
   Expect empty output.

A failure in any of these is a finding.

### Appendix B — Category Templates + Init Registry Cross-Consistency

Cross-check that bcf-1-2's category templates and bcf-1-3's File 1 framework registry agree on the 24 framework ids and their category assignments.

For each of the 24 ids, run `rg -F` against both sources and confirm the id appears in the correct category-bearing surface:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-architecture' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'naming' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-dimensions' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'archetype-expression' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'voice-system' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'terminology-bank' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'do-dont-pairs' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'messaging-hierarchy' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'ai-voice' .frameworks/brand/templates/categories/verbal.md .frameworks/brand/routes/init/SKILL.md

cd /data/projects/wp-component-editor/ && rg -F 'semiotic-positioning' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-visual-bridge' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'visual-spectra' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'reference-gathering' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'pattern-surfacing' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'distilled-principles' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'sensorial-coherence' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'inclusive-inputs' .frameworks/brand/templates/categories/visual.md .frameworks/brand/routes/init/SKILL.md

cd /data/projects/wp-component-editor/ && rg -F 'token-architecture' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'colour-system' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'typography-system' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'spacing-shape-motion' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'imagery-iconography' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'components-and-rules' .frameworks/brand/templates/categories/system.md .frameworks/brand/routes/init/SKILL.md
```

A framework id appearing in one source but absent from the other (or appearing in the wrong category's template — e.g., `naming` showing up in `visual.md` instead of `verbal.md`) is a Critical finding.

Also verify the init registry's count claim:

```
cd /data/projects/wp-component-editor/ && rg -F 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md
```

Expect at least one hit.

### Appendix C — Cross-Source Schema Parity Verification

Verify bcf-1-3's File 2 (session template) YAML appendix schema mirrors the spec's Data Models / Session artefact section byte-for-byte.

For each of the six session-appendix keys, confirm presence in BOTH the SKILL and the spec:

```
cd /data/projects/wp-component-editor/ && rg -F 'questions-deployed' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'lenses-touched' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'logic-treatment-tags' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'provenance-citations' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'session-retrospective-notes' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 're-entry-markers' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
```

Each grep must return hits from both files. A key present in the spec but absent in the SKILL is a Critical finding. A key present in the SKILL but absent in the spec is a High finding.

Verify the pin sentence is present:

```
cd /data/projects/wp-component-editor/ && rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md
```

Expect at least one hit. Absence is a Medium finding (the pin sentence is the load-bearing anchor for the cross-source-schema-parity lesson's runtime enforcement).

### Appendix D — Acceptance Criteria Closure

Walk Phase 1's load-bearing Acceptance Criteria and assess MET / UNMET status:

- **AC2 — Slash-command dispatch via `/brand <route>` works for all 8 routes.** Phase 1 provides the dispatch surface (bcf-1-1) and the `init` route (bcf-1-3); the remaining seven route files are authored in Phases 2 through 6. The catalogue surface is operational at Phase 1 close (one route, init, is live; the others are listed in the catalogue but their files are not yet authored — invoking them via `/brand <route>` will hit Unknown Route until their phases land). Assess as MET with the Phase 1 scope qualifier — the dispatch surface and catalogue are in place; route population is downstream work.
- **AC3 — Pre-init refusal fires when discovery foundation is absent.** Phase 1 (bcf-1-3) authored the refusal as Step 1 of the init SKILL. Verify the refusal logic is present, names the missing file path and the recovery path, and runs before the idempotence check. Assess as MET if the structural elements are in place; the load-bearing validation is Phase 7's behavioural validation.
- **AC9 — Question corpus seeded for all 24 workshop frameworks at init.** Phase 1 (bcf-1-3) embeds the 24-framework registry in File 1; the per-framework question corpora are authored in Phases 2 through 4 and copied in via init's third recursive copy. At Phase 1 close, the registry exists with 24 entries but the question corpora source directories are empty (correct intermediate state). Assess as PARTIAL — the registry surface is MET; the question-corpora population is downstream work.

For each criterion, name the specific deliverable section that satisfies it and any deferral to a later phase.

Also include a brief **cross-spec residue check** for Phase 1's surface — `rg -F 'skipped-frameworks'` across the brand framework tree should return zero hits (this is the v1 discovery field; the brand framework does not carry it). Hits are findings.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 1 deliverables are structurally sound. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phases 2 through 4 dispatch against the dispatch surface and the framework registry. The orchestrator's Phase 5 rewrite depends on the dispatch and registry surfaces being correct; finding gaps must close before that rewrite begins.
- **BLOCK**: Critical issues that undermine the spec's structural goals (e.g., the foundation-refusal ordering is broken; the framework registry is incomplete; the cross-source schema parity is fundamentally broken). Mark the most relevant implementation task as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/phase-1-review.md`. If a previous review exists, save to `.../phase-1-re-review.md` instead (preserves the original as audit trail).

```markdown
# Code Review: brand-creation-framework - Phase 1: Bootstrap infrastructure

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .claude/skills/brand/SKILL.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/routes.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/docs/README.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/references/communication-style.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/categories/verbal.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/categories/visual.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/categories/system.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/routes/init/SKILL.md | +N/-0 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good
[Positive aspects — faithful mirroring of discovery's shapes; clean cross-source parity; well-bounded scope; etc.]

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
[from process reflections aggregated across bcf-1-1, bcf-1-2, bcf-1-3]

#### Effective Patterns
[from process reflections]

#### Prompt Improvement Recommendations
[specific changes with reflection citations]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[For each implementation task with prescribed lessons:
- bcf-1-1: conversational-vs-autonomous + deterministic-dispatch-vs-dynamic-execution
- bcf-1-2: empty array
- bcf-1-3: conversational-vs-autonomous + cross-source-schema-parity
Cite what was prescribed, self-reported, and what the code evidence shows.]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale. Particularly consider whether the cross-source schema parity at three sources (template + spec + Phase 5 runner-to-be) suggests promoting weight from 5 to 5+ (already at fundamental, so no promotion) or whether a sub-discipline pattern emerges.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[bcf-1-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. Same for bcf-1-2 and bcf-1-3.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-1-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-1-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-1-3 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-1-review | templates/base/review-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. Consider whether the per-deliverable verbatim grep sweeps across all three implementation tasks suggest a template-level pattern.]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 1-Specific Analyses

### Appendix A — Dispatch Surface Conformance
[verification outcome: three-bullet boundary block presence, eight H3 route entries with correct slugs, communication-style byte-identity]

### Appendix B — Category Templates + Init Registry Cross-Consistency
[24-framework cross-check outcome: each id present in the correct category template AND in the init registry; total_frameworks: 24]

### Appendix C — Cross-Source Schema Parity Verification
[six-key cross-source verification: present in both bcf-1-3's File 2 inline block and the spec's Data Models section; pin sentence present]

### Appendix D — Acceptance Criteria Closure
[AC2 status (dispatch surface MET; downstream route population deferred); AC3 status (refusal structural MET; behavioural validation deferred to Phase 7); AC9 status (registry MET PARTIAL — corpora population deferred to Phases 2-4); cross-spec residue check for `skipped-frameworks` returns zero hits]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
