# Full-Spec Review Template

Instructions for conducting a cross-phase holistic review of an entire spec. Produces a review report as the handoff artifact.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## Your Task

Review the entire spec holistically -- not just individual phase changes, but how all phases fit together as a coherent whole. Analyze end-to-end data flow, cross-phase consistency, architectural coherence, accumulated technical debt, and spec fidelity. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing the complete spec `{{spec_name}}`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `{{spec_path}}/spec.md` (the original specification defining what was supposed to be built) and `{{spec_path}}/project-plan.md` (the implementation plan that broke the spec into phases).

2. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Get all task definitions, statuses, dependencies, `lessons` fields, and phase groupings.

3. **Task-creation handoffs**: For each task across all phases, read `{{spec_path}}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs contain the reasoning behind why prompts were crafted the way they were — the intended approach, template selections, and expected generator behavior. Use this to understand what the task author intended at each phase, so you can assess cross-phase evolution in task design quality.

4. **All progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Read ALL session `.md` files (not filtered by phase) to understand the full arc of the implementation -- every decision, deviation, retry, and reflection across all phases.

5. **Previous phase reviews**: Glob `{{spec_path}}/reviews/phase-*-review.md` and `{{spec_path}}/reviews/phase-*-re-review.md`. Read all existing phase review reports to understand what was already caught and addressed.

6. **All changed files**: Use `git log --oneline --all` to identify the full range of commits for the spec, then `git diff [first-spec-commit]~1..HEAD --name-only` to get the complete list of changed files. Read each changed file in its current state.
   - **Do not assume every spec-range change carries the task prefix. Run an out-of-pipeline-commit sweep:** `git log --oneline [first-spec-commit]~1..HEAD -- <spec-owned paths> | rg -v '\[<prefix>-'` (substitute the spec's task-ID prefix and owned paths). Every line it prints is a commit no phase review enumerated. Read it with `git show <sha>`, review it under the holistic dimensions below, and list it as its own row in the Changes Overview. An empty result is the pass. Origin: marketing-site `f234f60d`, a human commit between two phases that changed the header shown on every page. Only the closure task saw it (ms-review-full L1, Section 3 Rec 2).
   - **Nested-repo variant (conditional).** When the spec's output lives partly or wholly in **nested git repos** (independent `.git` directories that the monorepo `.gitignore` ignores, e.g. `docs-site/` and `marketing-site/` after an extraction), a monorepo `git diff` sees none of their content. Enumerate **three sources separately** and label each in the Changes Overview:
     1. **Monorepo outside the sites:** `git diff [first-spec-commit]~1..HEAD --stat` (configs, `.context/`, root README).
     2. **Each nested repo the spec owns entirely:** `git -C <site> log --oneline` and `git -C <site> ls-files`. The whole tracked tree is spec output.
     3. **Each nested repo the spec touched only in part:** `git -C <site> log --oneline -- <spec-slice paths>` plus `git -C <site> show` for the spec's own commits.
     Run the out-of-pipeline sweep above **per repo** (`git -C <site> log --oneline | rg -v '\[<prefix>-'`). Any zero-hit search over a nested repo uses an explicit site path plus a positive control (lesson `nested-repo-extraction-inheritance-breaks`).

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files.

8. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Holistic Analysis Dimensions

Analyze across these dimensions, which go beyond what phase reviews cover:

#### 1. End-to-End Data Flow

Trace the primary data and workflows through the entire spec lifecycle. For every piece of data produced in one phase, verify it is consumed correctly in a later phase. For every piece of data consumed, verify something produces it. Check that field names, data shapes, and conventions are identical at every touchpoint. Note any breaks where data is produced but never consumed, or consumed but never produced.

#### 2. Cross-Phase Consistency

Check that naming conventions, patterns, and architectural decisions made in early phases are followed consistently in later phases. Look for drift where Phase 5 does something slightly differently from Phase 1 despite handling the same concept. Check that templates match what skills and agents actually read and write.

#### 3. Completeness

Compare what the spec and plan described against what was actually built. Identify:
- Planned capabilities that were dropped
- Unplanned additions
- Gaps where a skill references a capability that no other skill provides
- Files that should have been updated consistently -- if a concept appears in 5 files, were all 5 updated?

**AC domain rule.** For each spec acceptance criterion, record a verdict with evidence verified at HEAD. Before marking a **universally quantified** criterion (*all*, *every*, *no*, *nothing*, *never*, *each*) MET, enumerate its domain from the live tree or the built output and check every member. A phase review's source-parity count, or a reconciliation against a prior inventory, is fidelity evidence only and cannot carry the verdict. For motion criteria, the domain is every element whose class list carries a `transition-*`, `animate-*` or `translate-*` utility, plus every `@keyframes` rule. The check is a computed-style probe of each member under `agent-browser set media reduced-motion`. For "single surface" or "single toggle" criteria, the domain is every consumer in the current tree, including config and build integrations added after the surface's own phase. The concept-in-N-files check above is the same rule applied to documentation claims: count the real consumers, then compare the count to what the code comments and records claim. Origin: marketing-site ms-review-full H1 (phase-2's 7/7 parity count passed "all motion respects `prefers-reduced-motion`" while three shared elements stayed ungated) and M2 (the sitemap filter ignored the "single toggle" flag). See the inventory-domain facet of lesson `enumerate-then-reconcile-for-completeness-contracts`.

#### 4. Component Boundary Analysis

For specs that modify multiple skills, agents, or components, verify clean handoffs between them:
- Overlapping responsibilities (two components doing the same thing)
- Gaps (nobody does a necessary thing)
- Stale references (one component references a capability that was moved or removed from another)

#### 5. Previous Review Integration

Read all phase review reports. For any findings that were marked as "address later" or "non-blocking", verify whether they were actually addressed in subsequent phases. Flag any that fell through the cracks.

##### 5a. Dual-Write Retroactive Sweep

At closure time, walk `{{spec_path}}/reviews/` and cross-reference against `{{spec_path}}/tasks/index.yaml`'s `meta.phases` array. For every phase entry in `meta.phases`, verify a canonical `reviews/phase-{N}-review.md` (or `reviews/phase-{N}.{M}-review.md` for fractional sub-phases) exists. When the canonical file is absent but a per-task handoff `tasks/{phase-review-task-id}/handoffs/review-result-1.md` exists, surface this as a finding (typically High severity — the dual-write discipline applies retroactively to phases that closed before it was codified).

The dual-write discipline says: every phase review must land in BOTH (a) the per-task `handoffs/review-result-1.md` (the agent-handoff path) AND (b) the canonical `reviews/phase-{N}-review.md` (the per-spec reading path). Phase reviews authored before the discipline existed are not exempt — review-fix should propagate the missing canonical doc by copying the per-task handoff.

Originated from inactive-fields-and-migrations full-spec review (ifm-review-full H1): the Phase 7 review existed only at `tasks/ifm-7-review/handoffs/review-result-1.md`; the canonical `reviews/phase-7-review.md` was missing. The dual-write discipline was codified at Phase 7.5 close but applies retroactively to Phase 7. Mechanical sweep: `for phase in $(yq '.meta.phases[].phase' tasks/index.yaml); do test -f "reviews/phase-${phase}-review.md" || echo "MISSING: phase-${phase}-review.md"; done` (or the equivalent in your shell).

##### 5b. Assumption Validation Log Terminal-State Audit

At closure time, read `spec.md`'s Assumption Validation Log and audit **every** row for terminal state. A row still reading `Pending` (or carrying empty `-` validation cells) at spec close is a gating finding — even when the assumption is validated in substance — because a non-terminal AVL row shipped into a closed spec blocks APPROVE until remediated (`ar-review-full` M1; `rest-security-hardening` rsh-review-full M1). For each non-terminal row, check whether its confirming (or refuting) evidence already landed in an earlier phase: if it did, the disposition is a bookkeeping flip (surface as Medium, route to review-fix to flip the row to `Confirmed` / `Refuted` / `Revised` with the phase's evidence in `Validated When` / `Validation Method` / `Outcome`); if the evidence genuinely does not exist, the assumption is unvalidated and that is a more serious substance gap.

**Split-evidence rows.** When the local dimension of an assumption is proven in-spec but a live dimension is deliberately out of scope (a live key, deploy or domain), the terminal disposition is `Confirmed (code-side); closed-with-deferral (<live dimension> → follow-up.md)`, or `Refined; closed-with-deferral …` when the local evidence is partial. It is never `Pending`. Give review-fix the exact replacement text for `Current Status`, `Validated When`, `Validation Method` and any contradicting `Outcome` sentence. Leave any embedded coordination-note token byte-for-byte, and route the live dimension to the deferral record (5c). Precedents: docs-site A3 (ds-review-full) and marketing-site A5 (ms-review-full).

This complements the per-phase checkpoint (`phase-review.md` context-loading step: flip an assumption's row in the same phase that validates it). The recurring failure mode is the opposite of the coordination-note case: evidence lands but the log cell is never updated, so closure has to catch the stale row. Prefer the phase-level flip; this closure audit is the backstop. See the `flip-avl-row-at-validating-phase-not-closure` lesson.

##### 5c. Deferral Record and Closure Register

Once the spec closes, nothing sweeps its progress register again. Every deferral must therefore leave closure with **one durable, greppable home**. Do all of the following and report them in a Phase-specific appendix:

1. **Closure register sweep.** Run `rg -n 'COORDINATION-NOTE \(open' {{spec_path}}/progress {{spec_path}}/spec.md`. Classify each line as a token or a prose mention (a sentence that merely names the marker). Task handoffs under `tasks/*/handoffs/` are frozen records, outside the register, and never edited.
2. **One live copy per still-deferred note.** For each origin tag, find every copy with `rg -n -F '<origin tag>' {{spec_path}}/progress {{spec_path}}/spec.md` (use `-e` or `--` if the tag starts with a dash). The **newest** `(open)` copy stays as the single live copy. An `(open)` token embedded in an AVL row of `spec.md` is the one allowed anchor duplicate. Every **older** copy flips in place to `COORDINATION-NOTE (closed: superseded by <file of the surviving copy>): …`, which changes only the state token. **Never rewrite a note body**, even to fix a stale value; put the correct value in `follow-up.md`. Notes that share an owner and a prerequisite may be **merged**, subject to the human's approval. Every copy of each merged note then flips to `(closed: merged into the session-NNN closure token)`, where NNN is the progress index's `last_session + 1`. The review supplies the merged token's exact complete line for the documentation step to emit.
3. **Superseded-owner sweep.** List every task with `status: superseded` in `{{spec_path}}/tasks/index.yaml` and every phase that `spec.md` (phases table or a supersession record) marks superseded. For each one, find what still names it as an owner: `rg -n -F '→ <superseded-task-id>]' {{spec_path}}/progress {{spec_path}}/spec.md` for open notes, and the AVL rows whose `Validated When` or deferral text names the superseded task or phase. An open note or a non-terminal AVL row whose owner is superseded has no one left to close it. Raise it as a finding (Medium; one finding for the set) and give review-fix the re-addressed target for each: the absorbing task id from the supersession record, or a named `follow-up.md` item. Also check the `spec.md` phases-table Status column: the `*-final` task must set every planned phase to `complete` or `superseded (<successor>)` (see `.frameworks/praxis/routes/create-tasks/SKILL.md` § Spec Completion Admin Task), so name any row still `pending` in the closure appendix. Origin: plugin-directory-submission pds-review-full Section 3 Rec 5. Commit `31a93f9d` recorded the Phase 6 supersession durably but left 11 notes and 4 AVL rows pointing at superseded owners, and the closure review had to reconcile 97 `(open)` copies; docs-site and marketing-site also closed with their planned phases still `pending`.
4. **Untokenized caveat sweep.** Read every phase `tasks/*-review/handoffs/human-decision-result-1.md` for caveats the human accepted with a condition ("placeholder; must be filled before launch", "confirm against live config"). Each must have a token, an AVL row, or a `follow-up.md` item. A launch-gating caveat that survives only as session prose or a source comment is a finding. Origin: marketing-site's ms-5-review impressum placeholder fell through four phases untokenized (ms-review-full M4).
5. **Propose `follow-up.md`.** Draft `{{spec_path}}/follow-up.md` as an appendix (format below). Review-fix writes it if the human approves.
6. **Expected post-fix sweep.** List every line the closure sweep should still match after review-fix and documentation run, each labelled "live copy", "AVL anchor", "prose mention (not a token)" or "to be emitted by documentation".

Precedents: docs-site (ds-review-full) and marketing-site (ms-review-full) both had to add these steps through the task prompt (Section 3 Rec 5 at ms-review-full).

#### 6. Spec Fidelity

Compare the original specification against the implementation. Note deviations, additions, and omissions. Distinguish intentional deviations (recorded in progress sessions as deliberate decisions) from silent drift (changes made without acknowledgment or rationale).

#### 7. Process Observations

Read all `process-reflection-*.md` files from every task's `handoffs/` directory across all phases. Aggregate the patterns to identify:

1. **Systemic friction points**: Issues that appeared across multiple phases, not just within one. These indicate deep prompt or pipeline design problems.
2. **Phase-over-phase improvement**: Did process reflections show improving patterns in later phases? Or did the same friction persist?
3. **Step-specific patterns**: Are generator reflections consistently different from evaluator reflections? This can reveal step-specific prompt issues.
4. **Prompt improvement recommendations**: Based on the full-spec aggregation, identify specific prompt changes that would have the highest impact. Each recommendation should cite evidence from multiple phases and specify the exact template or prompt file to change.

Include these in the "Process Observations" section of the review report.

#### 8. Task Design Assessment

For each task across all phases that has a `task-creation-result.md` handoff, compare the task author's stated intentions against actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did it follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompts? Cite specific friction from process reflections.
3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection match the actual task shape, or were there mismatches that caused deviation?
4. **Validations accuracy**: Were the validations arrays in the task prompts correct and complete? Did the evaluator catch what it should, or were validations too strict, too loose, or missing key checks?

After per-task assessment, perform the following **cross-phase analysis**:

- **Prompt quality evolution**: Did prompt quality improve across phases as the template catalogue evolved? Compare early-phase task-creation handoffs against late-phase ones. Look for evidence that authors incorporated lessons from previous phases when authoring later tasks.
- **Task-creation handoff usefulness**: Were task-creation-result handoffs from earlier phases useful context for later phases? Were there cases where a later phase generator could have benefited from knowing what an earlier phase author intended?
- **create-next-tasks review loop effectiveness**: Did the create-next-tasks review gate catch issues that would have otherwise reached execution? Were there patterns where the review loop consistently surfaced the same type of problem, suggesting a template or catalogue gap? Read the saved round files (`tasks/*/handoffs/task-creation-review-<n>.md`): count rounds per phase, check that round 1 carried a live-tree fact table and later rounds were deltas that stopped once no High or Medium remained, and list prompt facts that were wrong at execution but absent from (or marked `TRUE` in) a fact table.
- **Systemic task design patterns**: Are there patterns in task design quality that suggest needed catalogue-level changes — templates that were consistently misselected, validations that were consistently incomplete, or prompt structures that consistently caused generator deviation?

Summarize cross-phase patterns separately from per-task findings. Findings from this assessment inform the **Template Catalogue Recommendations** section of the report.

#### 9. Template Evolution Analysis

Perform a cross-phase retrospective on template effectiveness by comparing frozen task folders against execution outcomes across ALL phases. This dimension leverages the full-spec view to identify systemic template issues that single-phase reviews cannot detect.

##### a. Load All Manifests

For every task across all phases, read `{{spec_path}}/tasks/{task-id}/manifest.yaml`. Build a complete picture of which templates were used, how often, and with what customisations. Group tasks by the templates they share.

##### b. Cross-Phase Template Usage Patterns

For each template that was used in 2+ tasks across the spec:

1. Read each task folder's `index.yaml` and handoff artifacts in `{{spec_path}}/tasks/{task-id}/handoffs/`.
2. Compare how different tasks using the same template diverged in execution -- did later tasks follow the template more closely than earlier ones (learning effect), or did deviation increase (template mismatch)?
3. Check whether customisations applied to a template in early phases were repeated in later phases. Repeated customisations are strong signals that the template should be updated to include that content by default.

##### c. Template Evolution Quality

Evaluate whether templates improved over the spec's lifetime:

- **Well-evolved templates**: Identify templates where early customisations became standard practice in later tasks (even if the template file itself was not updated). These are candidates for formalizing the improvement.
- **Poorly-evolved templates**: Identify templates where the same customisation was applied repeatedly across phases without becoming a template change. These represent missed learning opportunities.
- **Systematic misselections**: Check the manifest `created_from.steps` across tasks. Were there cases where the composition diagram's selection criteria consistently led to the wrong template choice? (e.g., tasks that used `skill-implementation.md` but actually needed `react-component.md`).

##### d. Customisation Frequency Analysis

Aggregate the `customisations` arrays from all manifests across the spec. Identify:

- Customisations that appear in 3+ tasks -- these should become part of the base template or a new variant.
- Customisations that appear only in one phase -- these may be phase-specific and appropriate as customisations.
- Customisations that contradict each other across tasks -- these suggest the template is being stretched beyond its intended scope and may need to be split into distinct variants.

##### e. Infrastructure Signal Analysis

Look across all tasks for systemic signals:

- **Unused context patterns**: Context files that appear in task folders but were consistently ignored by generators across multiple phases. These are candidates for removal from default context lists.
- **Pipeline step patterns**: Steps that were skipped across 2+ phases (not just 2+ tasks in one phase). Cross-phase skipping is a stronger signal than within-phase.
- **Handoff format patterns**: Handoff formats that consistently caused problems for downstream agents. Check progress entries for retries or deviations caused by insufficient handoff context.
- **Composition diagram accuracy**: Were the selection criteria in the composition diagram correct? Did agents consistently end up with the appropriate template, or were there systematic misselections that the diagram's criteria did not anticipate?

##### f. Generate Recommendations

Each recommendation must include:

- **Template path**: The specific template file to modify.
- **Proposed change**: A specific, actionable description.
- **Evidence**: Which tasks and phases exhibited the pattern -- cite task IDs, phase numbers, and specific observations from manifests, handoffs, or progress entries.
- **Priority**: `high` (affects correctness), `medium` (affects efficiency), or `low` (cosmetic).
- **Scope**: Whether the recommendation applies to a single template or requires coordinated changes across multiple templates or the composition diagram.

### Standard Analysis Dimensions

Also apply these dimensions from phase-level review across the full codebase:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled
- **Pattern consistency**: Adherence to patterns across the full codebase
- **Performance**: Inefficiencies, accumulated performance debt
- **Test coverage**: Gaps across the full test suite

### Running Validation

Run the validation commands from `config/commands.json` at HEAD and record results (type-check, lint, tests, build, and any PHP/e2e gate the spec exercises).

When capturing a check's exit code, redirect the command's output to a logfile and read `$?` directly off the command (e.g., `npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"`, then Read the logfile) rather than piping to `tail` and reading `PIPESTATUS` — a `cmd | tail -30` chain reports `tail`'s exit code, and `${PIPESTATUS[0]}` reads back empty in this shell, costing a re-run.

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved.
- **High** (`H{n}`): Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium** (`M{n}`): Pattern drift, non-blocking inconsistencies, minor completeness gaps. Should be fixed.
- **Low** (`L{n}`): Style inconsistencies, documentation improvements, minor refinements. Small, but still a change review-fix should make.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc. The severity and verdict rules of `review/phase-review.md` apply here unchanged: every numbered finding at every severity is a change review-fix makes by default, items that need no change go under `### Observations (no action)`, and a path that silently deletes or corrupts user data is High or Critical, never Medium (pds-review-full Section 3 Rec 6).

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Spec is coherent and complete, and the numbered findings list is empty (review-fix: 0 items).
- **REQUEST_CHANGES**: The numbered findings list is non-empty; review-fix changes every numbered item unless the human opts items out. State the load on the Recommendation line (e.g. `REQUEST_CHANGES (review-fix: 9 items, ~medium; H1 gates closure)`).
- **BLOCK**: Fundamental problems that undermine the spec's goals.

## Output Format

Save the report to `{{spec_path}}/reviews/full-spec-review.md`. This is a separate file from phase reviews and does not overwrite them.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Do not subordinate any section to the others.

```markdown
# Full-Spec Review: {{spec_name}}

## Executive Summary
[2-3 sentence overall assessment of the spec as a coherent whole]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +N/-M | PASS/WARN/FAIL |

## What's Good
[Positive aspects of the overall implementation -- coherent architecture, clean boundaries, good evolution across phases]

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). Every numbered finding, at every severity, is a change review-fix makes by default; items that need no change go under Observations (no action).

### Critical (C)
[Issues affecting the spec as a whole -- architectural problems, missing capabilities, broken data flows, security issues. Must be resolved.]

### High (H)
[Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.]

### Medium (M)
[Pattern drift, non-blocking inconsistencies, minor completeness gaps. Should be fixed.]

### Low (L)
[Style inconsistencies, documentation improvements, minor refinements. Each is a "fix in review-fix" item; anything that needs no change belongs under Observations.]

### Observations (no action)
[Optional. Items verified sound, judged to need no change, or "note only": not numbered and not in review-fix scope. An observation a later spec or review must act on needs a token or a `follow-up.md` item. Omit this header when there are none.]

### End-to-End Data Flow Analysis
[Trace the primary data/workflow through the entire spec lifecycle. Document each handoff point between components. Note any breaks, inconsistencies, or dead ends in the data flow.]

### Cross-Phase Consistency
[Check naming conventions, patterns, field names, and architectural decisions across all phases. Note any drift where later phases deviate from patterns established in earlier phases.]

### Completeness Check
[Compare the original spec and plan against what was built. Identify: planned capabilities that were dropped, unplanned additions, and gaps where a component references something that nothing provides.]

### Component Boundary Analysis
[For multi-component specs: verify clean handoffs, no overlapping responsibilities, no gaps, no stale references between components.]

### Previous Review Integration
[Summarize findings from phase reviews. For any that were marked "address later" or "non-blocking", verify whether they were addressed. Flag anything that fell through the cracks.]

### Spec Fidelity
[Compare the original specification against the implementation. Note deviations -- distinguishing intentional discoveries (recorded in progress sessions) from silent drift.]

### Process Observations

#### Systemic Friction Points
[Issues from process-reflection-*.md files that appeared across multiple phases]

#### Phase-over-Phase Improvement
[Did process reflections show improving patterns in later phases, or did the same friction persist?]

#### Step-Specific Patterns
[Are generator reflections consistently different from evaluator reflections? Step-specific prompt issues.]

#### Prompt Improvement Recommendations
[Specific prompt changes based on full-spec aggregation. Each recommendation cites evidence from multiple phases and specifies the exact template or prompt file to change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each lesson that was prescribed across any phase task:
- What was prescribed (tasks' `lessons` arrays across phases)
- What generators reported applying (progress session narratives)
- Whether the code confirms or contradicts the self-reports
Note where lessons were effective or ineffective across the full spec.]

### Suggested Actions
[Specific actionable suggestions based on the full-spec view -- lessons that apply across phases, not just within one:]
- New lessons: patterns observed across multiple phases not yet captured as lessons
- Weight adjustments: increase or decrease by 1, with rationale citing cross-phase evidence
- Summary rewrites: if a one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent phases
- Merge suggestions: two lessons cover overlapping ground

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

#### Per-Task Analysis
[For each task that has a task-creation-result.md handoff:
- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
- **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction.
- **Template catalogue usage**: Did the template selection match the task shape?
- **Validations accuracy**: Were the evaluator validations correct and complete?]

#### Cross-Phase Task Design Patterns
[Synthesize findings across all phases:]

- **Prompt quality evolution**: Did prompt quality improve across phases as the template catalogue evolved? Compare early-phase task-creation handoffs against late-phase ones.
- **Task-creation handoff usefulness**: Were task-creation-result handoffs from earlier phases useful context for later phases? Were there cases where a later-phase generator could have benefited from knowing what an earlier-phase author intended?
- **create-next-tasks review loop effectiveness**: Did the review gate catch issues that would otherwise have reached execution? Were there patterns where the loop consistently surfaced the same problem type, suggesting a catalogue gap?
- **Systemic task design patterns**: Are there patterns suggesting needed catalogue-level changes — templates consistently misselected, validations consistently incomplete, or prompt structures consistently causing generator deviation?

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| task-id | N | templates/base/standard-pipeline.yaml | N customisations | brief summary of structural deviations |

### Cross-Phase Template Usage
[For each template used in 2+ tasks across the spec:]

**Template: path/to/template.md** (used in N tasks across M phases)
- Phase P1: task-id-1 -- [followed structure / deviated: description]
- Phase P2: task-id-2 -- [followed structure / deviated: description]
- Evolution assessment: [well-evolved / poorly-evolved / no change needed]

### Customisation Frequency
[Customisations that appeared in 3+ tasks -- candidates for template updates:]

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| description | N | task-id-1, task-id-2, ... | incorporate into template / create variant / keep as customisation |

### Composition Diagram Accuracy
[Were template selections consistently correct? Note any systematic misselections where the diagram's criteria chose the wrong template.]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low, scope: single-template/cross-template/diagram)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: task-id-1 (phase P1) experienced X, task-id-2 (phase P2) experienced Y
- **Rationale**: why this change would prevent the observed problems

---

## Phase 999-Specific Analyses

[Closure appendices: the acceptance-criteria closure matrix (AC domain rule, §3), the dual-write sweep (§5a), the AVL terminal-state audit with exact replacement texts (§5b), the coordination-note closure sweep, superseded-owner sweep and untokenized-caveat reconciliation (§5c), any closure re-proof gate table, and the proposed deferral record below.]

### Deferral Record (proposed `follow-up.md`)

[A proposal only. Review-fix writes `{{spec_path}}/follow-up.md` if the human approves. Source rule: a surviving live token is cited by `file:line` (never a copy that review-fix will flip); a new token is cited as "<review task> closure session (session-NNN)"; a decision is cited by its handoff `file:line`.]

~~~markdown
# Follow-Up — {{spec_name}}

Items deferred at closure (`<review task id>`, <date>). Each item names its source, priority and rough scope. This stub seeds a future create-spec invocation; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry (written by the closure task) records what {{spec_name}} built; the items below are out of its scope.

## <Owner: successor spec, existing spec, or pre-launch checklist>

### 1. <Item title>
- **Source**: <live token at file:line | new token, closure session | decision handoff file:line>
- **Priority**: high | medium | low
- **Scope**: <what the successor work must do, with file paths>
- **Rationale for deferral**: <why this spec did not do it>

## Process Notes (no successor-spec work owed)

- <maintenance triggers, accepted limitations, notes for a later spec>
~~~

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)

[Rationale for recommendation]

- **APPROVE**: Spec is coherent and complete and the numbered findings list is empty (review-fix: 0 items)
- **REQUEST_CHANGES**: The numbered findings list is non-empty; review-fix changes every numbered item unless the human opts items out
- **BLOCK**: Fundamental problems that undermine the spec's goals
```

