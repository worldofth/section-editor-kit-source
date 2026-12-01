# Review — scd-review-full: Full-spec review

You are conducting a holistic full-spec review of `slash-command-dispatch`. All three implementation phases are complete and each has its own phase review on file (`scd-1-review`, `scd-2-review`, `scd-3-review`, all approved). This review does NOT re-do phase reviews — it audits the spec as a coherent whole: end-to-end data flow across phases, cross-phase consistency of the dispatch contract, completeness against the spec's acceptance criteria, accumulated lesson and template-catalogue evolution, and any residue or drift the per-phase reviews could not have caught from inside a single phase.

The spec is markdown-only across all three phases — no source code, no test suite, no build pipeline. The validation surface is grep-based plus a deferred behavioural smoke-test from a fresh Claude Code session. The spec's three behavioural assumptions (A1, A4, A5) remain `Pending` at the time of this review because their validation requires fresh-session invocation; resolving them is the human-decision step's closure-phase sidebar job, not yours.

This review adapts `.context/praxis/templates/review/full-spec-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Closure-phase concerns are layered as two appendices after Section 3 and before the final Recommendation — never as peers of the three sections.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`. For patterns starting with `-`, route through the Grep tool to sidestep argv parsing.

## Context

You are reviewing the entire `slash-command-dispatch` spec. The spec directory is at `.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.context/praxis/specs/slash-command-dispatch/spec.md` (the original specification — Requirements, Acceptance Criteria, Assumption Validation Log, Lesson Recommendations) and `.context/praxis/specs/slash-command-dispatch/project-plan.md` (the implementation plan that broke the spec into three phases).

2. **Task index**: `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`. Eleven tasks (excluding scd-review-full and scd-final) carry `status: passed` across phases 1, 2, 3. Note each task's `lessons` array and `deviations` array.

3. **Task-creation handoffs**: For each implementation task and phase-review task, read `tasks/{task-id}/handoffs/task-creation-result.md` where it exists. These document the task author's intent at the time of authoring — load-bearing for Section 3's task-design assessment (per-task and cross-phase).

4. **All progress sessions**: `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`. Read every `session-*.md` file (eleven sessions at the time of this review — `session-001.md` through `session-011.md`). The sessions are the canonical execution narrative.

5. **Previous phase reviews**: Read the three canonical review reports at `.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`, `.../reviews/phase-2-review.md`, `.../reviews/phase-3-review.md`. Each phase-review's verdict is APPROVE; any standing or carry-forward findings from those reviews must be cross-checked here.

6. **All changed files**: `git log --oneline` to identify the spec's full commit range, then `git diff` (or per-file `git log`) to ground each phase's actual file changes. Read each changed file in its current state. The full file inventory is:
   - **Phase 1 deliverables**: `.claude/skills/praxis/SKILL.md`, `.claude/skills/discovery/SKILL.md` (the spec/plan referred to these as `.claude/skills/praxis.md` and `.claude/skills/discovery.md`, but scd-1-1 landed them as directory-style skills with `SKILL.md` inside — the actual paths at HEAD are the `<skill-name>/SKILL.md` form)
   - **Phase 2 deliverables**: `.frameworks/README.md` (routing protocol deletion), `.claude/CLAUDE.md` (line 7 rewrite), `.frameworks/praxis/routes.md` (line 3 rewrite), `.frameworks/discovery/routes.md` (line 3 rewrite)
   - **Phase 3 deliverables**: 65 rewrites in `.frameworks/praxis/docs/{getting-started,skills-reference,troubleshooting,philosophy-guide}.md` and `.frameworks/praxis/diagrams/orchestrator-control-flow.md`; 9 rewrites in `.frameworks/praxis/routes/{generate-diagram,work-next,create-tasks,review-spec}/SKILL.md`; 13 rewrites across seven `.frameworks/discovery/routes/*/SKILL.md` files; new lesson `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`; lessons index `total_lessons: 57 → 58`
   - **Phase 3 review-fix additions**: code fixes (M-1: `.frameworks/discovery/routes/discovery/SKILL.md:53` `/init discovery` → `/discovery init`; L-1: code-fence examples in praxis docs swept to namespaced form) AND four template-catalogue additions (R-Sec3-1 new `templates/generator/mechanical-sweep.md`; R-Sec3-2 new `templates/evaluator/sweep-verification.md`; R-Sec3-3 cross-template anchoring in `templates/evaluator/prompt-markdown-only.md`; R-Sec3-4 lessons-applied enumeration discipline added to four generator templates) plus the composition-diagram sync

7. **Lessons**: `.context/praxis/lessons/index.yaml` (`total_lessons` MUST read 58) and the relevant detail files:
   - `.context/praxis/lessons/conversational-vs-autonomous.md` (Phase 1 prescribed for scd-1-1, scd-1-2)
   - `.context/praxis/lessons/handoff-runtime-read.md` (Phase 1 prescribed for scd-1-2)
   - `.context/praxis/lessons/refactors-replace.md` (Phase 2 prescribed for scd-2-1, scd-2-2)
   - `.context/praxis/lessons/cross-source-schema-parity.md` (Phase 2 prescribed for scd-2-3)
   - `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (Phase 3 prescribed for scd-3-1, scd-3-2, scd-3-3)
   - `.context/praxis/lessons/three-layered-portability-discipline.md` (Phase 3 prescribed for scd-3-1)
   - `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` (THE NEW LESSON authored by scd-3-2; verify it is well-formed and content matches the spec source paragraph)

8. **Templates added by Phase 3 review-fix** (verify they landed and are wired into the catalogue):
   - `.context/praxis/templates/generator/mechanical-sweep.md`
   - `.context/praxis/templates/evaluator/sweep-verification.md`
   - `.context/praxis/templates/evaluator/prompt-markdown-only.md` (the Phase Po Skip Rationale subsection's cross-template anchoring paragraph)
   - `.context/praxis/templates/generator/{general,skill-implementation,refactor}.md` (each carries an Enumeration Discipline subsection)
   - `.context/praxis/templates/composition-diagram.md` (registers the two new templates)

9. **Process reflections**: Glob `tasks/*/handoffs/process-reflection-*.md` across every task. Aggregate friction patterns across the eleven tasks; the cross-phase view is what this review is uniquely positioned to surface (single-phase reviews see at most three sets of reflections).

10. **Config**: `.context/praxis/config/commands.json`. The spec has no validations array entries; the config is informational only.

## How to Work

### Holistic Analysis Dimensions

Analyze across these dimensions, which go beyond what individual phase reviews cover:

**End-to-End Data Flow** — Trace the dispatch contract through all three phases. Phase 1 establishes the two skill files; Phase 2 removes the inference layer those skills replace; Phase 3 sweeps the surface-area consequences. For every contract element (the three anti-inference directives, the arg-relay-verbatim discipline, the empty-arg fallback, the unknown-route fail-fast), verify the element is present and consistent across both skill files (Phase 1), is not contradicted by surviving prose elsewhere (Phase 2's deletion was complete), and is reflected in the user-facing docs (Phase 3's sweep is comprehensive). Note any breaks where a contract element is asserted in one phase but undermined or contradicted in another.

**Cross-Phase Consistency** — Check that conventions established in Phase 1 carry through Phase 3 cleanly. The two skill files were authored in lockstep (cross-source schema parity) — does their parity still hold at HEAD? The two `routes.md` files were rewritten in lockstep — does theirs? The 87 swept slash-command references in Phase 3 (65 + 9 + 13) should all conform to the namespaced shape established by Phase 1's skill prompts (`/praxis <route>` and `/discovery <route> [args]`). Spot-check across files for drift.

**Completeness** — Compare what the spec described against what was actually built. The spec names eight acceptance criteria (Acceptance Criteria section); Appendix A walks them. Beyond the criteria themselves, note any planned capability that was dropped, any unplanned addition (the four R-Sec3-* template-catalogue additions from Phase 3 review-fix are unplanned but were approved by the human-decision step — verify they are well-grounded by the phase's work and not feature creep).

**Component Boundary Analysis** — The spec touches three distinct artefact trees: `.claude/skills/` (host-layer dispatch), `.frameworks/` (framework infrastructure), `.context/praxis/` (praxis tooling). Verify the boundary is clean: praxis skills do not leak host-layer concerns; host-layer skills do not embed framework-internal logic; framework prose does not refer to host-layer artefacts beyond the slash-command invocation surface.

**Previous Review Integration** — Read all three phase reviews' findings. Any finding marked "address later", "non-blocking", or "deferred to scd-review-full" must be cross-checked here. Phase 3's review-fix landed M-1 and L-1 inline and applied four template-catalogue additions — verify all four landed as documented in the review-fix handoff and were not silently dropped. (Spot-check via `ls` and grep.)

**Spec Fidelity** — Compare the original spec's Requirements against the implementation. Note deviations — every implementation task's handoff reported "Deviations: None", but cross-phase deviations (a Phase 2 decision that drifted in Phase 3, or vice versa) would not show in any per-task handoff. The cross-phase view is what surfaces these.

**Process Observations** — Aggregate the process-reflection files across all eleven tasks. Friction patterns that appear in only one phase are within phase-review scope; friction patterns that recur across phases are this review's signal. Look for: friction in handoff-loading, friction in cross-source parity (lockstep edits), friction in grep-tool discipline (the literal-brace/`rg -F` rule and the `-` argv collision), friction in template adaptation.

**Task Design Assessment** — For each task with a task-creation-result handoff, compare the author's stated intentions against execution outcomes. Phase 3's review-fix promoted two sweep-specific templates (`generator/mechanical-sweep.md`, `evaluator/sweep-verification.md`) — Phase 1's and Phase 2's tasks used `generator/skill-implementation.md` adapted to dispatch-prose authoring, with no equivalent promotion. Was the promotion timing right (waited until three consecutive sweep tasks justified codification) or premature (one or two would have sufficed)? The cross-phase view answers this.

**Template Evolution Analysis** — Read all eleven task manifests (`tasks/*/manifest.yaml`). The Phase 1 and Phase 2 tasks share `generator/skill-implementation.md` as their advisory template; Phase 3 also used `skill-implementation.md` despite the sweep-discipline shape being a clean fit for the later-promoted `generator/mechanical-sweep.md`. Was this a mis-selection? (Probably not — `mechanical-sweep.md` didn't exist at scd-3-1's authoring time. But document the timing for the catalogue's narrative.) Aggregate customisation patterns: how many tasks customised the working-directory substitution, the predecessor-handoff runtime-read instruction, the lessons-applied enumeration discipline? Customisations that appear in 3+ tasks are candidates for the base template (the Phase 3 review-fix already promoted the enumeration discipline this way — verify the promotion).

### Standard Analysis Dimensions

Also apply these dimensions across the full surface:

- **Security**: Not applicable — markdown-only spec, no input handling, no auth surface.
- **Type safety**: Not applicable.
- **Logic correctness**: Verify the dispatch logic in both skill files is sound — the three-branch contract (Dispatch / Empty Arg / Unknown Route) must be complete and unambiguous.
- **Pattern consistency**: Already covered under Cross-Phase Consistency.
- **Performance**: Not applicable.
- **Test coverage**: Not applicable — no test suite.

### Severity Categories

- **Critical (C)**: A surviving bare-form slash-command reference inside `.frameworks/` that should have been swept; a missing or malformed contract element in either skill file (e.g., one of the three anti-inference directives missing); the routing protocol prose surviving in `.frameworks/README.md` (Phase 2 deletion incomplete); the new lesson detail file or index entry missing or malformed; security issues surfaced by the edits.
- **High (H)**: Cross-phase inconsistencies (e.g., the two skill files no longer byte-symmetric except for substitution tokens; the two `routes.md` files diverged after Phase 2); a Phase 3 template catalogue addition missing from `composition-diagram.md`; a phase-review finding marked "address later" that was not addressed; cross-source parity violations between in-scope files.
- **Medium (M)**: Pattern drift (a Phase 3 sweep used a slightly different namespaced form than Phase 1's skill prompts established); assumption-log rows that should advance based on aggregated evidence but remain Pending; documentation gaps where the post-sweep prose could reasonably be misinterpreted.
- **Low (L)**: Style preferences, minor wording variations, cosmetic improvements.

### Lesson Alignment Verification

For each prescribed lesson, verify cross-phase application:

- **`conversational-vs-autonomous`** (weight 4): prescribed for scd-1-1 and scd-1-2. Verify both skill files embed instructions directly (the conversational shape) rather than dispatching subagents. The dispatch skills' "do not spawn sub-agents" stance is the lesson's literal embodiment.
- **`handoff-runtime-read`** (weight 5): prescribed for scd-1-2. Verify scd-1-2's documented runtime-read of scd-1-1's authored skill kept the two files byte-symmetric except for substitution tokens. Spot-check `diff` between the two skill files; the diff should be small and substitution-only.
- **`refactors-replace`** (weight 4): prescribed for scd-2-1 and scd-2-2. Verify the routing protocol H2 was deleted, not deprecated; the CLAUDE.md pointer was rewritten, not extended. Any "previously" or "formerly" prose in either edited file is a finding.
- **`cross-source-schema-parity`** (weight 5): prescribed for scd-2-3. Verify the two `routes.md` opening paragraphs are byte-symmetric except for the documented substitution tokens (`praxis ↔ discovery`, `/praxis <route> ↔ /discovery <route>`).
- **`cross-spec-test-helper-duplication-silent-drift`** (weight 4): prescribed for all three Phase 3 sweep tasks. Verify each task's evaluator independently re-ran the sweep verification grep (per Phase 3's Appendix A); the discipline's load-bearing signal is the layer-3 grep, not the layer-1 directive.
- **`three-layered-portability-discipline`** (weight 3): prescribed for scd-3-1. Verify all three layers fired — the generator's directive (layer 1), the static context route-catalogue (layer 2), the evaluator's confirmatory grep (layer 3).
- **`deterministic-dispatch-vs-dynamic-execution`** (weight 3, NEW): authored by scd-3-2. The lesson's body content should faithfully convey the spec's framing (`spec.md` Lesson Recommendations section). Read both source paragraphs and confirm the lesson captures the dispatch-vs-execution split the spec articulated.

### Sweep Residue Verification

Appendix B is the structural catch. Run the residue greps independently of the per-phase evaluators' runs and the Phase 3 review's Appendix A.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Spec is coherent and complete. Acceptance criteria (Appendix A) are MET or documented-DEFERRED-TO-BEHAVIOURAL (A1/A4/A5 await fresh-session smoke-test, which is the human-decision step's closure-phase sidebar). Cross-phase consistency holds. The four R-Sec3-* template additions are well-grounded by Phase 3's sweep experience.
- **REQUEST_CHANGES**: Inconsistencies or gaps need to be resolved before closing the spec. A surviving bare reference, a malformed lesson, a missing template-catalogue addition, or a phase-review finding that fell through the cracks is the archetypal trigger.
- **BLOCK**: Fundamental problems undermining the spec's goals. A wholesale sweep escape, a missing skill file, or a security issue would block. None is expected given the three approved phase reviews.

## Output Format

Save the report to `.context/praxis/specs/slash-command-dispatch/reviews/full-spec-review.md`. This is a separate file from the three phase reviews and does not overwrite them.

The report has three equally prominent sections, followed by closure-phase appendices, then the final decision. Do not subordinate any section.

```markdown
# Full-Spec Review: slash-command-dispatch

## Executive Summary
[2-3 sentence overall assessment of the spec as a coherent whole — the dispatch surface lands, the protocol retires, the surface-area consequences clear]

## Changes Overview
| File | Phase | Changes | Assessment |
|------|-------|---------|------------|
| .claude/skills/praxis/SKILL.md | 1 | new file (~35 lines) | PASS/WARN/FAIL |
| .claude/skills/discovery/SKILL.md | 1 | new file (~35 lines) | PASS/WARN/FAIL |
| .frameworks/README.md | 2 | routing protocol H2 deleted, intro trimmed | PASS/WARN/FAIL |
| .claude/CLAUDE.md | 2 | line 7 rewritten | PASS/WARN/FAIL |
| .frameworks/praxis/routes.md | 2 | line 3 rewritten | PASS/WARN/FAIL |
| .frameworks/discovery/routes.md | 2 | line 3 rewritten (lockstep) | PASS/WARN/FAIL |
| .frameworks/praxis/docs/* + diagrams/* | 3 | 65 bare → namespaced | PASS/WARN/FAIL |
| .frameworks/praxis/routes/{4 files}/SKILL.md | 3 | 9 bare → namespaced | PASS/WARN/FAIL |
| .frameworks/discovery/routes/{7 files}/SKILL.md | 3 | 13 bare → namespaced (3 forms) | PASS/WARN/FAIL |
| .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md | 3 | new lesson detail | PASS/WARN/FAIL |
| .context/praxis/lessons/index.yaml | 3 | append entry, total_lessons 57→58 | PASS/WARN/FAIL |
| .context/praxis/templates/generator/mechanical-sweep.md | 3-fix | new (R-Sec3-1) | PASS/WARN/FAIL |
| .context/praxis/templates/evaluator/sweep-verification.md | 3-fix | new (R-Sec3-2) | PASS/WARN/FAIL |
| .context/praxis/templates/evaluator/prompt-markdown-only.md | 3-fix | Phase Po cross-reference (R-Sec3-3) | PASS/WARN/FAIL |
| .context/praxis/templates/generator/{general,skill-implementation,refactor,mechanical-sweep}.md | 3-fix | Enumeration Discipline subsection (R-Sec3-4) | PASS/WARN/FAIL |
| .context/praxis/templates/composition-diagram.md | 3-fix | register new templates | PASS/WARN/FAIL |
| .frameworks/discovery/routes/discovery/SKILL.md | 3-fix | M-1 /init discovery → /discovery init | PASS/WARN/FAIL |
| .frameworks/praxis/docs/* + diagrams/* | 3-fix | L-1 fenced code blocks swept | PASS/WARN/FAIL |

## What's Good
[Coherent architecture, clean cross-phase boundary discipline, lesson and template catalogue accumulation grounded in the phase's work]

---

## Section 1: Code Findings

Issues found across all phases. Categorized by severity, numbered sequentially.

### Critical (C)
[Or "None."]

### High (H)
[Or "None."]

### Medium (M)
[Or "None."]

### Low (L)
[Or "None."]

### End-to-End Data Flow Analysis
[Trace the dispatch contract through Phase 1 → Phase 2 → Phase 3. Note any breaks or inconsistencies.]

### Cross-Phase Consistency
[Lockstep parity (two skill files, two routes.md files); namespaced-form consistency across the 87 swept references.]

### Completeness Check
[Spec requirements vs implementation. Note dropped capabilities (none expected), unplanned additions (the four R-Sec3-* template-catalogue additions — verify well-grounded), and gaps.]

### Component Boundary Analysis
[`.claude/skills/` (host) vs `.frameworks/` (framework infrastructure) vs `.context/praxis/` (praxis tooling) — clean boundaries, no leaks.]

### Previous Review Integration
[Walk each phase review's findings. Phase 1: no code findings, only carry-forward behavioural smoke-test. Phase 2: M-1 (CLAUDE.md verbosity, doc note, not a fix-required finding). Phase 3: M-1 + L-1 fixed inline, four R-Sec3-* applied. Confirm everything landed; flag anything that fell through.]

#### Dual-Write Retroactive Sweep (§5a)
[Walk reviews/ against tasks/index.yaml's meta.phases. For each phase entry in meta.phases (1, 2, 3, 999), verify the canonical reviews/phase-{N}-review.md exists for phases 1/2/3. Phase 999 produces this file (full-spec-review.md) — not phase-999-review.md. Flag any missing canonical doc as High.]

### Spec Fidelity
[Compare spec Requirements against implementation. Cross-phase deviations (none expected — every implementation task reported "Deviations: None" — but cross-phase aggregation may surface drift that single-task reports could not).]

### Process Observations

#### Systemic Friction Points
[Aggregate process-reflection-*.md across all eleven tasks. Recurring patterns vs phase-isolated.]

#### Phase-over-Phase Improvement
[Did process reflections improve across phases — fewer friction items per task in Phase 3 than Phase 1?]

#### Step-Specific Patterns
[Generator-reflection vs evaluator-reflection patterns.]

#### Prompt Improvement Recommendations
[Specific template or prompt changes, cited to evidence across multiple phases.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations.

### Prescribed vs Applied Analysis
[Per lesson, per phase, with code evidence. Seven lessons total across the spec, plus the new lesson scd-3-2 authored.]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended" with rationale. The new deterministic-dispatch-vs-dynamic-execution lesson was authored mid-spec by scd-3-2; do NOT re-recommend it. Section 2 should note its presence and quality but not re-author.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and template-catalogue evolution.

### Task Design Assessment

#### Per-Task Analysis
[For each of the eleven tasks with a task-creation-result.md handoff: prompt effectiveness, prompt issues, template catalogue usage, validations accuracy.]

#### Cross-Phase Task Design Patterns
[Did prompt quality improve across phases? Were task-creation handoffs from earlier phases useful to later phases? Did the create-next-task review gate catch issues that would otherwise have reached execution?]

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| scd-1-1 | 1 | standard-pipeline.yaml | N | brief summary |
| scd-1-2 | 1 | standard-pipeline.yaml | N | brief summary |
| scd-1-review | 1 | review-pipeline.yaml | N | brief summary |
| scd-2-1 | 2 | standard-pipeline.yaml | N | brief summary |
| scd-2-2 | 2 | standard-pipeline.yaml | N | brief summary |
| scd-2-3 | 2 | standard-pipeline.yaml | N | brief summary |
| scd-2-review | 2 | review-pipeline.yaml | N | brief summary |
| scd-3-1 | 3 | standard-pipeline.yaml | N | brief summary |
| scd-3-2 | 3 | standard-pipeline.yaml | N | brief summary |
| scd-3-3 | 3 | standard-pipeline.yaml | N | brief summary |
| scd-3-review | 3 | review-pipeline.yaml | N | brief summary |

### Cross-Phase Template Usage
[For each template used in 2+ tasks across the spec — `generator/skill-implementation.md` is used in eight implementation tasks across all three phases; `evaluator/prompt-markdown-only.md` is used in all eight; `review/phase-review.md` is used in three phase-review tasks; `documentation/review.md` is used in three.]

### Customisation Frequency
[Customisations that appeared in 3+ tasks. The Phase 3 review-fix already promoted the lessons-applied enumeration discipline (R-Sec3-4) into the base generator templates. Are there other recurring customisations not yet promoted?]

### Composition Diagram Accuracy
[Did `composition-diagram.md`'s selection criteria correctly route task authors to the right templates? `generator/skill-implementation.md` was the right pick for the dispatch-skill authoring tasks (Phase 1) and the markdown-edit tasks (Phase 2 and Phase 3). The post-spec hindsight that `generator/mechanical-sweep.md` would have been ideal for Phase 3 sweep tasks is a TIMING observation, not a misselection — the template did not exist when scd-3-1 was authored.]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence (cross-phase), Rationale, Priority. Or "None — Phase 3 review-fix's four R-Sec3-* additions have already closed the catalogue-evolution gaps surfaced by this spec."]

---

## Closure-Phase Analyses

### Appendix A — Acceptance Criteria Closure Walk

Walk the spec's eight acceptance criteria from `spec.md` § Acceptance Criteria. For each, label MET / UNMET / DEFERRED-TO-BEHAVIOURAL with concrete evidence.

| # | Criterion (paraphrased) | Status | Evidence |
|---|-------------------------|--------|----------|
| AC1 | Fresh session can invoke `/praxis create-spec` and the create-spec route's Phase 1 dialogue starts without inference-layer interference | DEFERRED-TO-BEHAVIOURAL | A1 in Assumption Log; depends on fresh-session smoke-test (human-decision sidebar) |
| AC2 | Fresh session can invoke `/discovery discovery wp-component-editor` and the discovery orchestrator runs against that subject | DEFERRED-TO-BEHAVIOURAL | A1 in Assumption Log; same fresh-session smoke-test |
| AC3 | `/praxis` and `/discovery` invoked with no args list their framework's routes and ask which to run | DEFERRED-TO-BEHAVIOURAL | A5 in Assumption Log; same fresh-session smoke-test |
| AC4 | `/praxis fubar` and `/discovery fubar` fail fast with the route catalogue | DEFERRED-TO-BEHAVIOURAL | A5 in Assumption Log; same fresh-session smoke-test |
| AC5 | `.frameworks/README.md` contains no "## Routing Protocol" section; Framework Registry and Convention preserved | MET | grep result + side-by-side read |
| AC6 | `.claude/CLAUDE.md` line 7 rewritten to thin invocation pointer with no "read it first to understand the routing protocol" prose | MET | grep + read of current line 7 |
| AC7 | `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` opening paragraphs rewritten to remove "pointed here" cross-references | MET | grep + side-by-side parity check |
| AC8 | `rg` sweep across praxis and discovery route names returns zero bare-form references inside `.frameworks/`; namespaced forms are the only survivors | MET (modulo documented out-of-scope categories) | Appendix B greps |

The behavioural acceptance criteria (AC1–AC4) require a fresh Claude Code session. The human-decision step's Closure-Phase Sidebar provides three resolution paths: (a) run-it-now, (b) waive with explicit rationale, (c) BLOCK on verification. Do NOT silently approve a full-spec review with AC1–AC4 unresolved; record the deferred behavioural verification as an explicit gate in this section so the human-decision step has a clear signal to act on.

### Appendix B — Cross-Phase Sweep Residue & Lesson/Template Sync

Independent residue verification across the full spec surface.

1. **Praxis bare-form sweep** (Phase 3 scope):

   ```
   cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/ .frameworks/praxis/routes/
   ```

   Expected: zero in-scope hits. Out-of-scope hits (path tokens, routes.md self-references, interpolation prose) are observation-only.

2. **Discovery bare-form sweep** (Phase 3 scope):

   ```
   cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
   ```

   Expected: zero in-scope hits.

3. **Routing protocol prose residue** (Phase 2 scope):

   ```
   cd /data/projects/wp-component-editor/ && rg -n 'Routing Protocol|routing protocol|pointed here|four-case' .frameworks/ .claude/
   ```

   Expected: zero hits inside `.frameworks/README.md`, `.claude/CLAUDE.md`, `.frameworks/praxis/routes.md`, `.frameworks/discovery/routes.md`. Hits inside spec/plan/progress documents (audit-trail prose) are out-of-scope and observation-only.

4. **Lesson sync verification**:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
   cd /data/projects/wp-component-editor/ && rg -n 'id: deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
   cd /data/projects/wp-component-editor/ && ls -la .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
   ```

   All three should pass: `total_lessons: 58`, one entry match, lesson detail file present and non-empty.

5. **Template catalogue sync verification** (Phase 3 review-fix additions):

   ```
   cd /data/projects/wp-component-editor/ && ls -la .context/praxis/templates/generator/mechanical-sweep.md .context/praxis/templates/evaluator/sweep-verification.md
   cd /data/projects/wp-component-editor/ && rg -n '^### .generator/mechanical-sweep' .context/praxis/templates/composition-diagram.md
   cd /data/projects/wp-component-editor/ && rg -n '^### .evaluator/sweep-verification' .context/praxis/templates/composition-diagram.md
   ```

   Both templates present, both registered as H3 anchors in `composition-diagram.md`. (Backtick-aware grep pattern per the codified convention in `composition-diagram.md`'s preamble.)

6. **Enumeration discipline verification** (R-Sec3-4):

   ```
   cd /data/projects/wp-component-editor/ && rg -i -n 'enumeration discipline' .context/praxis/templates/generator/general.md .context/praxis/templates/generator/skill-implementation.md .context/praxis/templates/generator/refactor.md .context/praxis/templates/generator/mechanical-sweep.md
   ```

   Expected: at least one match per file (four files total). Use case-insensitive matching (`-i`) — `mechanical-sweep.md` uses title-case `Enumeration Discipline` while the three retrofitted templates use lowercase `enumeration discipline`; both forms are correct and a case-sensitive grep produces a false-negative parity mismatch.

7. **Phase Po cross-template anchoring** (R-Sec3-3):

   ```
   cd /data/projects/wp-component-editor/ && rg -n 'sweep-verification' .context/praxis/templates/evaluator/prompt-markdown-only.md
   ```

   Expected: at least one match (the cross-reference paragraph at the end of the Phase Po Skip Rationale section).

For each grep, paste output verbatim. Any unexpected hit is a finding.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale citing concrete evidence from the analysis above. Note explicitly whether the deferred behavioural smoke-test (AC1–AC4 / A1, A4, A5) blocks the approval or is being routed through the human-decision step's Closure-Phase Sidebar. The recommendation here can be conditional ("APPROVE subject to fresh-session smoke-test passing per the sidebar") — the sidebar resolves the conditional.]
```

## Boundaries

You do NOT modify source files, deliverables, lesson detail files, or templates. You do not run the sweep yourself in a way that modifies files. You do not commit. Your output is the review report.

You do not collapse the three-section spine into a flat numbered list. Section 1, Section 2, Section 3 are mandatory and equally prominent. The two closure appendices come after Section 3 and before the Recommendation — never as peers of the three sections inside the spine, and never as items in a flat severity-categorised list.

You do not run the deferred behavioural smoke-test (the fresh-session invocation gate for A1, A4, A5). The smoke-test is the human-decision step's closure-phase sidebar job; your role is to NAME the gate explicitly in Appendix A so the sidebar has a clear signal to act on. Silently approving without naming the deferral is a process failure.

Empty subsections still keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear in the report. The same applies to "None." in any of the four severity rows of Section 1.
