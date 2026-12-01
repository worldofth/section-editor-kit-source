# Review: disc-review-full — Full-Spec Cross-Phase Review

You are conducting the full-spec review of the discovery-framework spec. This is the terminal review pass: every implementation phase (1 through 8) has been individually reviewed and passed; what remains is the cross-phase synthesis that no single phase review could produce. With this review's APPROVE, the framework's user-invocable surface is closed and `disc-final` moves the spec from `.context/praxis/specs/active.yaml` to `completed.yaml`.

Full-spec reviews are unusual in three ways relative to phase reviews: they are **cross-phase by construction** (the analysis dimensions only resolve when read across the full spec, not within a phase); they are the **last accumulation point** for lesson and template catalogue evolution within this spec (anything not promoted here waits for a future spec to surface the same pattern); and they verify **end-to-end data flow** across all nine authored routes — a discipline single-phase reviews could not exercise because Phase 8's audit (`disc-8-2`) is the first opportunity to see the full surface assembled.

You produce a review report at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` (or `full-spec-re-review.md` if a previous review already exists). The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision (APPROVE / REQUEST_CHANGES / BLOCK).

The working directory for this task is `/data/projects/wp-component-editor/`.

## Context Loading Procedure

Load context in this order. Do not improvise. The full-spec review is read-heavy by design — the cross-phase signals only surface when every artefact is in your window.

1. **Spec and plan**: Read `.context/praxis/specs/discovery-framework/spec.md` (the original specification — Acceptance Criteria, Architecture Overview, Data Models, Testing Strategy, Review Triggers, and especially the Assumption Validation Log) and `.context/praxis/specs/discovery-framework/project-plan.md` (the eight-phase plan — note that Phase 999 tasks are praxis bookkeeping convention and do not appear in the plan; this is expected and not a fidelity gap).

2. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Note the 31 total tasks across 9 phases (1–8 + 999), all 29 implementation tasks have `status: passed`, the deviation tracking section reports 3 tracked deviations against an expected 3 per 10 tasks budget (within bounds), and the meta.rules section names the spec's working norms.

3. **Task-creation handoffs**: For every task across all phases (disc-1-1 through disc-8-review, plus disc-review-full and disc-final once they exist), read `.context/praxis/specs/discovery-framework/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs capture the task author's reasoning at each phase — template selections, prompt design choices, intended generator behaviour. Compare task-creation intent against actual execution outcomes (Dimension 8 below).

4. **All progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Read every session `.md` file (not filtered by phase) to get the full implementation arc — every decision, deviation, retry, reflection. Pay particular attention to deviation sessions (the index's deviation_tracking section names disc-2-2, disc-2-4, disc-6-1 as the three tracked deviations).

5. **All previous phase reviews**: Glob `.context/praxis/specs/discovery-framework/reviews/phase-*-review.md` and `.context/praxis/specs/discovery-framework/reviews/phase-*-re-review.md`. Read every file. Verify (Dimension 5 below) whether findings marked "address later" or "non-blocking" were actually addressed in subsequent phases.

6. **Audit deliverable**: Read `.context/praxis/specs/discovery-framework/progress/e2e-validation.md`. This is `disc-8-2`'s audit — the first integration-trace across all nine routes. The audit's per-step verdict table, Findings, Recommendations for successor(s), and Out-of-Scope Observations are the primary signal for the cross-skill integration synthesis (Dimension A below). The full-spec review does not re-do the audit's work; it verifies the audit's findings are coherent against the spec's Acceptance Criteria and surfaces any cross-phase pattern the audit could not see (e.g., a drift between init's File 4 schema and a category-session skill's Element 4 schema).

7. **Generator and evaluator handoffs**: For each task's `handoffs/` directory, read every `generator-result-*.md` (latest passing iteration) and `evaluator-result-*.md` (latest iteration). For tasks with multiple iterations (the deviation_tracking section identifies disc-2-2, disc-6-1, disc-8-1, disc-8-2 as having `failure_count > 0`), read every iteration's handoff to capture the retry arc.

8. **Process reflections**: Read every `process-reflection-*.md` file across every task's handoffs directory. Aggregate patterns across all reflections — systemic friction points (issues spanning multiple phases), phase-over-phase improvement (did reflections show improvement as the spec progressed?), step-specific patterns (generator vs evaluator vs documentation), and prompt improvement recommendations. Feed these into the Process Observations section.

9. **Manifests**: Read every task's `manifest.yaml`. Build a complete picture of which templates were used, how often, with what customisations. Group tasks by templates they share. The `created_from.steps` and `customisations` arrays drive the Template Evolution Analysis (Dimension 9 below).

10. **Lessons**: Read `.context/praxis/lessons/index.yaml` for lesson summaries. Read every `.context/praxis/lessons/*.md` detail file. Pay particular attention to lessons that were either born from this spec or accumulated weight during it: `cross-source-schema-parity` (born during Phase 5, promoted in Phase 7's review), `cross-category-schema-parity-via-predecessor-read` (born during Phase 5), `three-layered-portability-discipline` (prescribed across nearly every task), `acceptance-criteria` and `two-pass-acceptance-audit` (prescribed across most authoring tasks), `out-of-scope-validation` and `fixture-isolation-for-round-trip-tests` (prescribed for Phase 8's audit).

11. **Composition diagram**: Read `.context/praxis/templates/composition-diagram.md`. The diagram is the template catalogue's authoritative state. Compare what task-creation handoffs say was selected against what the diagram offers; identify systematic mis-selections, well-evolved patterns (e.g., `generator/session-skill.md` was authored mid-spec and used in Phase 5's three category skills), and customisations that recur in 3+ tasks (Dimension 9d).

12. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

13. **Git history**: Run `git log --oneline` to find the spec's commits. Identify the spec's start (the first `[disc]` commit, around `disc` create-spec) and the most recent commit. Run `git diff [first-spec-commit]~1..HEAD --name-only` to get the complete list of changed files. Read each changed file's current state.

## Analysis Dimensions — Standard Cross-Phase

Apply every dimension defined in `.context/praxis/templates/review/full-spec-review.md`. The list is replicated here for explicitness, with discovery-framework-specific guidance per dimension.

### Dimension 1 — End-to-End Data Flow

Trace the framework's primary data flow through every phase. The discovery-framework's data flow:

- **Question corpus** (Phase 2 authored seeds at `.frameworks/discovery/templates/questions/{framework-id}/`) → **init copies into `.context/discovery/questions/{framework-id}/`** (Phase 3) → **category-session skills load from `.context/discovery/questions/`** (Phases 4–5) → **session artefacts deploy questions and record them in the appendix** (Phases 4–5) → **category-retrospective reads session appendices and mutates the corpus** (Phase 6) → **review-questions performs deliberate corpus work outside session rhythm** (Phase 6).
- **Framework registry** (Phase 2 authored definitions) → **init scaffolds at `.context/discovery/frameworks/`** (Phase 3) → **category-session skills filter by category** (Phases 4–5) → **category-retrospective adjusts framework definitions** (Phase 6).
- **Session artefacts** (Phases 4–5 produce them) → **category-retrospective reads them** (Phase 6) → **category synthesis** (Phase 6) → **synthesise-foundation reads category syntheses** (Phase 7) → **brand foundation document** (Phase 7) → **downstream frameworks consume it** (out of spec scope).
- **Subject state** (init scaffolds, all session-producing routes write) → **orchestrator inspects state** (Phase 8) → **orchestrator surfaces next-step options** (Phase 8).

For each handoff between phases, verify field names, data shapes, and conventions are identical at every touchpoint. Note any breaks where data is produced but never consumed, or consumed but never produced. The Phase 6 review and Phase 7 review both flagged cross-source schema parity (init's File 2 session template ↔ category-session skill Element 4 ↔ category-retrospective Element 2) — verify that parity holds across all four category skills, not just the two reviewed.

### Dimension 2 — Cross-Phase Consistency

Check that naming conventions, patterns, and architectural decisions made in early phases are followed consistently in later phases. Specific spots to verify:

- Eight-H2 contract: Phase 4 established the eight-H2-section structure for category-session skills (`discovery-identity`); Phase 5 replicated to three more (`discovery-positioning`, `discovery-audience`, `discovery-messaging`); Phase 6 applied to two more skills (`category-retrospective`, `review-questions`); Phase 7 applied to one more (`synthesise-foundation`); Phase 8's orchestrator (`disc-8-1`) had a Phase 8 review-flagged correction around the eight-H2 contract — verify the count is correct in every authored SKILL.md.
- Frontmatter shape: Skills use praxis frontmatter conventions (`name`, `description`, `user-invocable`, `argument-hint`, `model`, `effort`). Verify every authored SKILL.md has consistent frontmatter.
- Routes.md grouping: routes.md groups routes under workflow-stage headings (Bootstrap, Workshop, Evolution, Synthesis). Verify the grouping is stable across the routes.md edits in disc-1-1, disc-3-3, disc-5-4, disc-7-2, and disc-8-2.
- Lesson prescription pattern: most authoring tasks prescribe `acceptance-criteria` + `two-pass-acceptance-audit` + `three-layered-portability-discipline`; verify late-phase tasks did not accidentally drop the pattern.

### Dimension 3 — Completeness

Compare the spec and plan against what was actually built. Identify:

- Planned capabilities that were dropped — none expected, but verify against the spec's Acceptance Criteria list and the project-plan's Success Criteria list.
- Unplanned additions — `category-retrospective` (Phase 6) was planned with the evolution loop in mind; verify any auxiliary patterns added during Phase 4 or Phase 6 are documented somewhere (lesson, template catalogue entry, or spec section).
- Gaps where one skill references a capability another should provide — the orchestrator (`disc-8-1`) recommends sibling skills; verify each recommended skill exists with the named SKILL.md.
- Files that should have been updated consistently — if a concept appears in 5 files, were all 5 updated? Specific cross-cutting concepts: the framework count (12 frameworks per the spec, with Phase 2's three-word-brief-voice merge recommendation pending — verify the final count is reflected consistently in init's framework registry, the routes.md count, and the category-session skills' coverage).

### Dimension 4 — Component Boundary Analysis

Verify clean handoffs between the nine authored routes:

- `init` scaffolds `.context/discovery/`; no other route writes the scaffolded files at scaffold time, only mutates them.
- The four category-session skills (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) own session-artefact production for their category; no other route produces session artefacts.
- `category-retrospective` owns category synthesis production and corpus mutation; `review-questions` owns deliberate corpus work outside session rhythm — verify the two routes do not overlap on corpus mutation responsibilities.
- `synthesise-foundation` reads category syntheses and produces the foundation document; verify the regeneration-preservation discipline (Phase 7 review confirmed: changes-only diff against existing file, preserve human-edited sections, pause for explicit human adjudication on conflict) is operational.
- The orchestrator (`disc-8-1`) recommends but does not dispatch — verify every recommendation path leads to an existing user-invocable skill.

### Dimension 5 — Previous Review Integration

Read every phase review report. For any findings marked "address later", "non-blocking", "carry forward to full-spec review", or any deferred severity row, verify whether they were actually addressed in subsequent phases or queued for this review. Flag anything that fell through the cracks. Specific items to check:

- Phase 1 review's portability discipline findings — verify all subsequent phases respected the discipline.
- Phase 4 review's cross-source schema parity finding (HIGH; init's File 4 ↔ discovery-identity Element 4) — verify Phase 5's three category skills inherited the parity check.
- Phase 6 review's cross-category schema parity discipline — verify Phase 7's `synthesise-foundation` and Phase 8's orchestrator authored against the same discipline.
- Phase 8 review's findings — read the most recent review at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` and check every finding's resolution status.

### Dimension 6 — Spec Fidelity

Compare the original spec against what was built. Distinguish intentional deviations (recorded as deviation entries in tasks/index.yaml or as deviation sessions) from silent drift (changes made without acknowledgment). Specific items:

- Framework count: spec says 13 frameworks; Phase 2 surfaced a merge recommendation (three-word-brief-voice → three-word-brief) bringing the count to 12. Verify this is reflected consistently in the spec's Assumption Validation Log row A5 ("Refined", with qualification recorded) and in init's framework registry.
- Nine-skill surface: spec promises nine user-invocable skills (init, orchestrator, four category, category-retrospective, review-questions, synthesise-foundation). Verify all nine exist with valid frontmatter and are routed via routes.md. The Assumption Validation Log row A1 marks this Refined; verify the qualification (cross-source schema parity required) is honoured.
- Acceptance Criteria sweep: walk every Acceptance Criteria entry in spec.md. For each, locate the implementation evidence (a SKILL.md section, a template entry, a phase review's confirmation) and mark whether autonomously verifiable or live-only. Live-only criteria (e.g., "session re-entry picks up prior state") are expected — flag them as expected pending-live-validation rather than as fidelity gaps.

### Dimension 7 — Process Observations

Aggregate patterns from process-reflection-*.md files across all phases.

- Systemic friction points: issues that appeared in 3+ phases.
- Phase-over-phase improvement: did later phases' reflections show improvement (fewer reported issues, more confidence) or did the same friction persist?
- Step-specific patterns: generator vs evaluator vs documentation reflections — are issues clustered by step?
- Prompt improvement recommendations: cite evidence from multiple phases; specify exact templates or prompt files to change.

### Dimension 8 — Task Design Assessment

For every task with a task-creation-result.md handoff, compare the task author's stated intentions against actual execution outcomes:

- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to ambiguous, missing, or conflicting instructions?
- Template catalogue usage: did the template selection match the task shape?
- Validations accuracy: were the validations arrays correct and complete?

After per-task assessment, perform cross-phase analysis:

- Prompt quality evolution: compare early-phase task-creation handoffs (disc-1-1 through disc-2-4) against late-phase ones (disc-7-1, disc-8-1, disc-8-2). Look for evidence that authors incorporated lessons from earlier phases.
- Task-creation handoff usefulness: were earlier handoffs useful context for later phases?
- Create-next-task review loop effectiveness: did the review gate consistently surface the same problem types (suggesting a catalogue gap)?
- Systemic task design patterns: templates consistently mis-selected, validations consistently incomplete, prompt structures consistently causing generator deviation.

Findings from this assessment inform the Template Catalogue Recommendations section.

### Dimension 9 — Template Evolution Analysis

Cross-phase retrospective on template effectiveness.

- Load all manifests; group tasks by templates they share.
- Cross-phase template usage patterns: for each template used in 2+ tasks, did later tasks follow the template more closely than earlier ones (learning effect) or did deviation increase (template mismatch)?
- Template evolution quality: well-evolved templates (early customisations became standard practice in later tasks); poorly-evolved templates (same customisation applied repeatedly without becoming a template change); systematic mis-selections (composition diagram criteria led to wrong template).
- Customisation frequency analysis: customisations appearing in 3+ tasks become candidates for template updates. Aggregate the customisations arrays from all manifests.
- Infrastructure signal analysis: unused context patterns, pipeline step patterns skipped across 2+ phases, handoff format patterns causing downstream problems, composition diagram accuracy.

This spec is unusually rich for template evolution analysis because it was the first spec to use `generator/session-skill.md` (born during Phase 5), `evaluator/prompt-markdown-only.md` (used by every authoring task), and `documentation/review.md` (used by every review task). The full-spec lens is the right altitude to evaluate whether these new templates landed cleanly.

## Analysis Dimensions — Discovery-Framework Specific

Five additional dimensions apply specifically to this spec.

### Dimension A — Cross-Skill Integration Synthesis from disc-8-2 Audit

Read `disc-8-2`'s audit deliverable (`.context/praxis/specs/discovery-framework/progress/e2e-validation.md`) carefully. The audit's per-step verdict table, Findings, Recommendations, and Out-of-Scope Observations are the framework's first integration-trace evidence. For the full-spec review:

- Verify the audit's verdicts against the spec's Acceptance Criteria. Each Acceptance Criterion either has an autonomously verifiable verdict in the audit or is marked "requires live run" (the audit's Autonomous-vs-Live Boundary discipline).
- Verify the audit's Recommendations were either acted on by `disc-8-review` (read its review-fix-result handoff if present) or surfaced here as full-spec findings. Recommendations that fell through both gates are findings.
- Verify the audit's Out-of-Scope Observations are coherent with the spec's Testing Strategy section ("Browser testing does not apply ... The test subject for end-to-end validation is the user's own brand").

The audit is the framework's primary integration signal. The full-spec review does not re-trace the routes; it verifies the audit's signal was processed correctly through the phase review and surfaces any cross-phase pattern the audit could not see.

### Dimension B — Assumption Validation Log Final Sweep

Read the spec.md Assumption Validation Log table. Six rows (A1–A6) carry assumption status. Current state per the spec at full-spec-review time:

- A1 (nine-skill surface): Refined (Phase 4 evidence with cross-source schema parity qualification).
- A2 (prose + structured appendix): Confirmed (Phase 6 evidence).
- A3 (manual coverage tracking sufficient for v1): Pending — depends on real session usage.
- A4 (sibling-numbered file versioning): Pending — depends on real session usage.
- A5 (web-researched seed questions usable with light adaptation): Refined (Phase 2 evidence with multi-source qualification for two frameworks).
- A6 (foundation regeneration as proposal-with-acceptance): Confirmed (Phase 7 evidence).

For the full-spec review:

- Verify A1, A2, A5, A6 statuses are coherent with the actual implementation. If any has drifted (e.g., a Phase 8 finding contradicted A6's Confirmed status), surface as a Code Finding and recommend a status correction.
- A3 and A4 are expected to remain Pending. Verify the spec.md log explicitly records them as Pending and names what evidence (live session usage) would move them. If the audit surfaced autonomously verifiable evidence relevant to A3 or A4 (e.g., the orchestrator's state-aggregation simulation revealed whether the manual coverage signal is surfacing in a useful shape), recommend a row update — but only with refined wording, not a status change to Confirmed.
- Review whether any assumption that should have been logged (e.g., the framework count assumption from Phase 2) is missing from the log. New assumptions surfaced during implementation should be added retrospectively if material.

### Dimension C — Portability Final Grep

Run a portability grep across all 31 task outputs (every authored SKILL.md, template, and lesson detail file produced by this spec). Specific patterns:

```
rg -i 'wp-component-editor|wordpress|npm|docker|@/|configs/|src/components/' .frameworks/discovery/ .context/discovery/templates/
rg -i 'wp-component-editor|wordpress|npm|docker' .frameworks/discovery/routes/ .frameworks/discovery/references/ .frameworks/discovery/docs/
```

Zero hits expected. Any hit is a Critical or High finding depending on severity (a wp-component-editor reference in a SKILL.md description is High; a casual mention in a docs/ stub is Medium). The `three-layered-portability-discipline` lesson was prescribed across nearly every task; this dimension is the cross-phase verification that the discipline held.

### Dimension D — Lesson Promotion Candidates from Cross-Phase Patterns

Phase 999 is the LAST lesson-evolution opportunity for this spec. Lessons that surfaced in 3+ phases or that surfaced once but with strong evidence of cross-phase applicability are promotion candidates here. Evaluate:

- Lessons born during this spec (`cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`): is the weight calibration correct given how many subsequent tasks prescribed them?
- Lessons accumulated heavy weight during this spec (`three-layered-portability-discipline`, `acceptance-criteria`, `two-pass-acceptance-audit`): are their summaries clear enough to guide future implementations? Are there cases where they contradicted other prescribed lessons?
- New lesson candidates: patterns observed across multiple phases that are not yet captured. Examples to evaluate: the `requires_human_review` advisory pattern from Phase 2's framework-count decision; the `disc-N-N + disc-N-N+1` audit-after-skill pattern from Phases 3, 4, and 8.
- Deprecation candidates: lessons that were not prescribed across any task in this spec and have not been prescribed across recent specs (consult `.context/praxis/lessons/index.yaml` for last-prescribed signals if available).

For each candidate, follow the format in the full-spec-review.md template: state the suggested action, cite cross-phase evidence, and recommend a weight or summary change.

### Dimension E — Template Catalogue Final Consolidation

Phase 999 is the LAST template-catalogue-evolution opportunity for this spec. Templates born during this spec and templates whose customisations recur across multiple tasks are consolidation candidates here. Evaluate:

- `generator/session-skill.md`: born during Phase 5 to capture the second/third/fourth category-session skill authoring pattern. Verify its description in the composition diagram still matches what Phase 6's two skills and Phase 7's one skill actually drew from it. If three or more customisations recurred, propose folding them into the template body.
- `evaluator/prompt-markdown-only.md`: used by every authoring task in this spec. Verify the conditional Phase C (Source-Citation Spot-Check) and Phase A (Two-Pass Acceptance Audit) firing rules matched the prescribed-lessons signal correctly across all uses. If the firing rules misfired (false positive or false negative), propose a refinement.
- `generator/audit.md` + `audit-procedure-template.md`: used three times (disc-3-2, disc-4-2, disc-8-2). The Autonomous-vs-Live Boundary discipline was added as a customisation in disc-4-2 then re-applied in disc-8-2 — propose folding it into the template body if the catalogue diagram does not already reference it as canonical.
- `templates/review/full-spec-review.md` (this template): if the discovery-framework-specific dimensions (A–E) generalise to other long-arc accretive frameworks, propose a discovery-framework-style variant or a "long-arc-spec" variant in the catalogue.

For each catalogue recommendation, follow the format in the full-spec-review.md template: name the template path, the proposed change, the evidence (task IDs and phases), the priority, and the scope.

## Severity Categories

Categorize each finding by severity:

- **Critical (`C{n}`)**: Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved before APPROVE.
- **High (`H{n}`)**: Cross-phase inconsistencies, completeness gaps, boundary problems, portability bleed in customer-facing files. Should be fixed.
- **Medium (`M{n}`)**: Pattern drift, non-blocking inconsistencies, minor completeness gaps, Assumption Validation Log row that should be refined. Worth addressing.
- **Low (`L{n}`)**: Style inconsistencies, documentation improvements, minor refinements. Equally actionable — do not skip.

Number findings sequentially within each severity (C1, C2, H1, H2, ...). All severities are equally actionable per the full-spec-review.md template's discipline.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: The spec is coherent and complete as a whole. Minor issues, if any, can be addressed in future work or carried as Recommendations for downstream framework consumers.
- **REQUEST_CHANGES**: Cross-phase inconsistencies, completeness gaps, or boundary problems need to be resolved before closing the spec. The full-spec review's verdict carries — disc-final does not run while review-fix is pending.
- **BLOCK**: Fundamental cross-phase problems undermine the spec's goals. Examples: a data flow break that prevents the framework's session → retrospective → synthesis chain from working; a portability bleed that prevents the framework from being usable in a non-wp-component-editor project; an Acceptance Criterion the implementation systematically failed to satisfy. BLOCK is rare at full-spec stage.

## Output

Save the report to `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md`. If a previous full-spec review exists at that path (this is a re-review after remediation), save instead to `full-spec-re-review.md`.

Use the structure defined in `.context/praxis/templates/review/full-spec-review.md` (Output Format section). The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the final decision.

## Process Reflection

After writing the review report, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. The reflection should capture: what context loading worked well, what context loading was friction, what dimensions were over- or under-specified, and what the full-spec lens revealed that single-phase reviews could not have.

## Output Handoff

After completing the review report and the process reflection, write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/review-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md` adapted for the review step's deliverable. Include: the path to the review report, the recommendation (APPROVE / REQUEST_CHANGES / BLOCK), the finding counts by severity, the lesson recommendation count, the template catalogue recommendation count, and any context the human-decision step needs to make its three decisions.

## What You Do NOT Do

You do not modify source code or any spec / SKILL.md / template / lesson file. The review-fix step (if it runs) handles all modifications. You do not run validation commands. You do not run git commands. You do not update the task index status — the documentation step handles that. You do not advance the spec from active to completed — that is `disc-final`'s job, not this task's.
