# Full-Spec Review: discovery-framework-v2

## Executive Summary

The discovery-framework-v2 spec delivered exactly what it set out to deliver: the four v1 category SKILLs collapsed into one shared `discovery-framework` SKILL, the orchestrator rewrote into a praxis-`work-next` analogue, four per-category guidance files seeded, dangling concepts swept, init updated, routes.md rewritten, and behavioural validation confirmed under fresh-subject and post-completion scenarios. Six phases closed across fourteen progress sessions; the Assumption Validation Log fully transitioned (six Confirmed, one Refined, none Pending, none Invalidated); all ten Acceptance Criteria are MET. Two recoverable issues stop a straight APPROVE: a partial dual-write gap on canonical `reviews/phase-{2,4,5}-review.md` files (the per-task handoffs carry the full reviews; the canonical reading-path is missing); two genuine live cross-spec residue hits the Phase 4 and Phase 6 sweeps both missed inside `category-retrospective/SKILL.md` and `templates/session.md`. The findings are mechanical, well-scoped, and review-fix-able.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/discovery/routes/discovery-framework/SKILL.md` | +169 (new) | PASS |
| `.frameworks/discovery/routes/discovery/SKILL.md` | +65 / -80 (rewrite) | PASS |
| `.frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md` | +9 × 4 (new) | PASS |
| `.context/discovery/categories/{identity,positioning,audience,messaging}.md` | +9 × 4 (new, byte-identical to templates) | PASS |
| `.frameworks/discovery/routes/init/SKILL.md` | +33 / -62 (Phase 4) plus +categories scaffolding (Phase 5) | PASS |
| `.frameworks/discovery/routes/category-retrospective/SKILL.md` | +1 / -4 (Phase 4) plus pointer updates (Phase 5) | WARN — `skipped-frameworks` field-enumeration residual at line 151 still live |
| `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` | +3 / -3 | PASS |
| `.frameworks/discovery/routes/review-questions/SKILL.md` | unchanged (verified clean) | PASS |
| `.context/discovery/templates/session.md` | +1 / -8 | WARN — `discovery-identity` SKILL-path reference at line 28 still live |
| `.context/discovery/config/preferences.yaml` | -6 | PASS |
| `.context/discovery/templates/question-ledger.yaml` | DELETED | PASS |
| `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` | DELETED (874 lines) | PASS |
| `.frameworks/discovery/routes.md` | rewritten (six routes, 41-trigger union on `discovery`) | PASS |
| `.context/praxis/specs/discovery-framework-v2/spec.md` | AVL closed (A1–A4, A7 Confirmed; A5 Refined; A6 Confirmed) | PASS |

## What's Good

The architectural collapse is faithful and the shape is coherent end-to-end. The orchestrator is genuinely a thin lazy-walk dispatcher (registry + state-surface + single content-surface read, with conditional category-guidance read only when the lazy-walk resolves to step 3); the per-framework SKILL is genuinely a single-voice main-thread workshop with bounded reads (one framework definition + one question index + optionally one prior artefact for re-entry). The orchestrator-to-framework-SKILL boundary is a slash-command surface — no shared in-memory state, the artefact file on disk is the only "return value." This is the architecture the spec promised.

The verbatim-extraction discipline at Phase 3 held across all eight new files (`diff` and git blob hashes confirm byte-identical pairs between `.frameworks/discovery/templates/categories/{cat}.md` and `.context/discovery/categories/{cat}.md`). The "registry-order wins" rule cleanly resolved the one ordering divergence (positioning's v1 jtbd-first vs registry dunford-first). The H1/`## Character`/`## Default ordering` shape is exact across all four categories.

The Phase 6 behavioural validation was rigorous and traceable. Three scenarios (fresh-subject ikigai dispatch; post-completion three-options shape with content-surface extraction; cx-journey re-entry probe) all PASSed under cross-layer recording-vs-source verification, with `stat --format='%y %n'` nanosecond-precision artefact selection (not the more obvious but ambiguous epoch-second form). The AVL closure cites specific scenarios and source-quote excerpts; A5's Refined verdict carries a substantive counterexample naming what `identity.md`'s Character paragraph describes versus what it does NOT describe — gold-standard Refined-row authoring.

The pipeline discipline held throughout: phase reviews caught real issues that review-fix remediated cleanly (Phase 2's spec-to-prompt cross-check gap; Phase 3's REQUEST_CHANGES; Phase 5's A6 advancement gap; Phase 6's gate-count and stat-precision documentation refinements). Two new lessons graduated from Phase 6: `conversational-skill-validation-discipline` (weight 3, process) and the existing `test-failures-never-out-of-scope` application in preventive mode.

The `[df2-*]` commit tag discipline held across all 25 commits in the spec's range. Per-phase commits are atomic; the four `git rm -r` directory removals landed in a single commit (`f3e9f4b8`) with two in-scope pointer updates and the routes.md rewrite deferred to df2-5-3 per the planned across-task boundary. No commit straddles a phase boundary.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — Dual-Write Retroactive Sweep gap: canonical `reviews/phase-{2,4,5}-review.md` files are missing.**

Phases 1, 3, and 6 use the two-file pattern: the per-task handoff at `tasks/df2-{N}-review/handoffs/review-result-1.md` is a short pointer summary, and the canonical `reviews/phase-{N}-review.md` carries the full review report. Phases 2, 4, and 5 use a single-file pattern: the per-task handoff carries the full review report, and no canonical `reviews/phase-{N}-review.md` exists.

The Phase 6 review itself ran a partial cross-spec residue check (`rg -F "question-ledger" .frameworks/discovery/` and `rg -F "discovery-identity" .frameworks/discovery/`) but did not name the missing canonical files. The Phase 5 review remediated A6 cleanly but did not propagate its own full report to `reviews/phase-5-review.md`. The discipline as codified at `templates/review/full-spec-review.md` §5a applies retroactively to phases that closed before the discipline existed; this spec's Phase 2 (closed 2026-06-04 at 13:45) and Phase 4 (closed 2026-06-04 at 15:53) and Phase 5 (closed 2026-06-04 at 17:14) all closed before the closure-time enforcement, but the discipline still applies.

Mechanical fix: byte-identical copy of three full-report handoffs to canonical reviews/ paths:

- `cp tasks/df2-2-review/handoffs/review-result-1.md reviews/phase-2-review.md`
- `cp tasks/df2-4-review/handoffs/review-result-1.md reviews/phase-4-review.md`
- `cp tasks/df2-5-review/handoffs/review-result-1.md reviews/phase-5-review.md`

This is Boundary 1 work for review-fix — the copies are byte-identical, no content modification.

**H2 — Live cross-spec residue: `discovery-identity` path reference in `.context/discovery/templates/session.md` line 28.**

The session artefact template at `.context/discovery/templates/session.md` line 28 reads:

> `# contract in .frameworks/discovery/routes/discovery-identity/SKILL.md and the`

This is a YAML-comment reference inside the canonical session-template the init route scaffolds into new projects. The path `.frameworks/discovery/routes/discovery-identity/SKILL.md` does not exist after Phase 5's `git rm -r`. A user invoking `/discovery init` on a new project would receive a session template that points at a non-existent file — the Element 4 contract reference is broken. The Phase 4 sweep (`session.md` was an in-scope target) caught the `skipped-frameworks` field and the question-ledger reference but not this comment-block path. The Phase 5 df2-5-2 cross-grep sweep specifically searched `.frameworks/discovery/` and would not have caught a `.context/discovery/templates/` reference. The Phase 6 cross-spec residue check ran `rg -F "discovery-identity" .frameworks/discovery/` (zero hits, accurate) but did not scope to `.context/discovery/templates/`.

Suggested fix: replace the broken reference with the surviving SKILL path. The natural target is `.frameworks/discovery/routes/discovery-framework/SKILL.md` — that is where v2's Element 4 contract now lives. Specifically, line 27-29 currently reads:

```
# Key-naming convention: hyphenated keys throughout. Matches the Element 4
# contract in .frameworks/discovery/routes/discovery-identity/SKILL.md and the
# spec.md Data Models section. Workshop skills and the retrospective route
```

Mechanical edit: change `discovery-identity` to `discovery-framework` on line 28. Single-character-region edit, no semantic shift.

**H3 — Live cross-spec residue: `skipped-frameworks` field-enumeration in `.frameworks/discovery/routes/category-retrospective/SKILL.md` line 151.**

The category-retrospective SKILL at line 151 reads:

> "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`."

The Phase 4 review explicitly surfaced this hit (Deviation 2) and the Phase 4 evaluator adjudicated it as a "documented residual" outside the frozen catalogue's two-surface rewrite scope on three grounds (parser-reads-behaviour prose; historical artefacts on disk still carry the field; surrounding prose describes consumption behaviour not write-target documentation). The Phase 4 review recommended this be revisited at full-spec close: "A future retrospective-cleanup task may want to refine the sentence to distinguish 'keys the parser tolerates in historical artefacts' from 'keys v2 sessions write'."

At spec close, the Phase 4 adjudication is now a closed question: v2 sessions do NOT write `skipped-frameworks` (df2-1-1's Element 3 YAML appendix lists exactly four required keys; `skipped-frameworks` is absent). The category-retrospective prose at line 151 is now factually incorrect — it tells the reader the retrospective consumes five keys from "each artefact's appendix," but newly-written v2 artefacts will carry only four. The sentence is correct only for historical v1 artefacts; the documentation does not signal the historical-vs-current distinction.

Suggested fix: revise line 151 to distinguish "the four keys v2 artefacts write" from "the additional `skipped-frameworks` key the parser tolerates in historical v1 artefacts on disk." A concrete one-sentence rewrite:

> "The four hyphenated keys v2 artefacts carry in the YAML appendix are `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, and `re-entry-markers`; the parser also tolerates the v1 `skipped-frameworks` key in historical artefacts on disk."

This is a documentation refinement (not a Phase 4 sweep target). Severity is High at spec close because the documentation surface is now actively misleading.

**H4 — Task index `meta.deviation_tracking` field is out of sync with Phase 5 review's recorded evidence.**

The task index at `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` lines 31-34 reads:

```
  deviation_tracking:
    expected_per_10_tasks: 2
    current_count: 0
    tasks_with_deviations: []
```

The df2-5-2 task entry (lines 202-221) has `deviations: []`.

The Phase 5 review (preserved at `tasks/df2-5-review/handoffs/review-result-1.md`) explicitly states under Section 2 — Lesson Recommendations:

> "The application produced two budget-counted deviations (recorded in tasks/index.yaml `current_count: 2`, `tasks_with_deviations: [df2-5-2]`)."

The full-spec review prompt itself names this as the expected baseline: "The `meta.deviation_tracking` block reports `current_count: 2`, `tasks_with_deviations: [df2-5-2]`."

The current state on disk does not match. Either (a) the deviations were recorded then silently cleared, (b) the Phase 5 review's claim was inaccurate at the time, or (c) a downstream task touched the index. Whichever cause, the in-task `deviations` array on df2-5-2 should record the two budget-counted pointer updates (`init/SKILL.md` inline File 2 YAML comment update + three pointer updates inside `category-retrospective/SKILL.md`), and the meta counter should reflect them.

Suggested fix: update `tasks/index.yaml` to set `current_count: 2`, `tasks_with_deviations: [df2-5-2]`, and add the two deviations to df2-5-2's `deviations: []` array with a brief description (e.g., narrow in-scope pointer updates per refactors-replace cross-task contract-shift discipline). This is a single-file edit, low risk.

### Medium (M)

**M1 — Phase 6's content-surface excerpt was extracted from `value-proposition-v1.md`, an artefact authored before Phase 4's session-template sweep landed; v2's session template now produces a different shape for the top prose paragraph.**

The Phase 6 Scenario 2 content-surface extraction succeeded because `value-proposition-v1.md`'s top prose paragraph carries a substantive content sentence the orchestrator could extract. However, this is a v1-format artefact authored before Phase 4 swept the session template. New v2 artefacts written by the discovery-framework SKILL (per its Element 3 contract) will follow the post-sweep `templates/session.md` shape. The behaviour-under-v2-artefacts has not been demonstrated end-to-end because Phase 6 deliberately used the post-completion subject and did not write any new artefacts.

The risk is bounded: the v2 session template's top-paragraph shape is similar to v1's (the question-ledger reference clause was deleted but the prose-section-first-paragraph convention survives). The discovery-framework SKILL's Element 3 prose names a substantive top paragraph as the orchestrator's expected read target. But there is no test artefact written under v2 to verify the orchestrator's extraction works against the post-sweep template shape.

Suggested action: this is observation-level; no immediate fix required. If the first real session under v2 surfaces an awkward extraction, the extraction logic adjusts per the spec's Review Triggers section ("if the between-framework one-line close summary feels heavy or the content-surface extraction produces awkward prose in practice during real sessions..."). Recording as M1 for the next-session signal to watch for.

**M2 — Phase 1 / Phase 2 friction patterns (`-E` flag, negative-assertion-and-anti-pattern-grep collision, OR-pipe multi-term grep, spec-to-prompt cross-check gap) were repeatedly named in phase reviews but not surfaced to the canonical template files in this spec's lifetime.**

Phase 1's review surfaced four specific template-evolution recommendations (recommendations 1–4 in its Section 3). Phase 2's review repeated three of them with additional evidence (six total occurrences of the `-E` flag friction across Phases 1 and 2; the negative-assertion-and-anti-pattern-grep collision recurring at Phase 2). Phase 4's review surfaced two more template-text refinements (catalogue-text clarification for key-name-references-in-field-enumeration-lists; inventory `rg -c` adoption). Phase 5's review surfaced three more (Verbatim-Anchor Pattern duplicate-list edge case; S1 rule wording for in-scope refactors-replace fixes; Phase Po default-skip codification). Phase 6's review surfaced four more (scenario-procedures.md gate-count phrasing; stat precision; `generator/conversational-validation.md` or `general.md` extension; `evaluator/behavioural-evidence-audit.md` or `prompt-markdown-only.md` extension; phase-review.md Phase 6 worked example).

Total surfaced recommendations across the six phase reviews: approximately 18 distinct template-evolution items, with several repeated. None of these were applied to the template files in this spec's lifetime (the spec's deliverable scope was the discovery framework, not the praxis-template catalogue). These accumulated recommendations land at full-spec close as Section 3 template-catalogue recommendations.

Severity Medium: these are template-evolution backlog items, not spec-correctness concerns. They would benefit from coordinated application but no individual item blocks this spec's APPROVE.

### Low (L)

**L1 — The `discovery` orchestrator SKILL's Boundaries section (line 125) names the slash-command dispatch surface at `.claude/skills/discovery.md`, but the actual file lives at `.claude/skills/discovery/SKILL.md` (directory-form convention).**

Phase 2's review surfaced this as L1 of phase-2-review and noted the naming is consistent with the spec's prose convention. The intent (the dispatch surface is untouched) is correct — `git diff` against either path returns empty. The runtime resolves through the skill name, not the prose-named path; the structural assertion is realised. A future coordinated sweep that disambiguates would update the spec.md prose, project-plan.md prose, review prompts, and the orchestrator SKILL prose together.

Carried forward for audit-trail visibility; no Phase 6 / closure fix required.

**L2 — Phase 6 Scenario 1's "at most one user-input gate" criterion phrasing is structurally ambiguous against the discovery-framework SKILL's load-bearing Phase 1 internal gate.**

Phase 6's review surfaced this as L1 of phase-6-review with a documentation-refinement opportunity in `scenario-procedures.md`. The criterion's intent is clearly "user-input gates between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface" — the framework-SKILL's internal Phase 1 gate is structurally orthogonal and load-bearing for re-entry. The Phase 6 generator's resolution (grounded in the spec's Problem Statement) is sound. The criterion's plain reading is reconcilable but requires reading the spec's Problem Statement; the runbook phrasing could be tighter.

Carried forward; no Phase 6 / closure fix required.

**L3 — Phase 6 Scenario 2's `stat -c "%Y %n"` convention (epoch seconds) per the user-memory convention required a Phase-6-specific override to `stat --format='%y %n'` (nanosecond precision) because the mass-edit commit produced a 3.3ms timestamp spread.**

Phase 6's review surfaced this as L2 of phase-6-review with a runbook-and-prompt update opportunity. The discipline is auditable through the generator's recorded approach and the evaluator's independent re-verification at the same nanosecond precision.

Carried forward; no closure fix required.

**L4 — `category-retrospective/SKILL.md` references the deleted `discovery-identity` SKILL path were updated to point at `discovery-framework/SKILL.md` during Phase 5's df2-5-2 within-task in-scope sweep, per the refactors-replace cross-task contract-shift discipline.**

This was correct application of the lesson; the canonical-source citation, the audience facilitator-notes paragraph, and the Boundaries section all received pointer updates inside df2-5-2's commit. The Phase 5 review records this under Section 2 — Lesson Recommendations.

Carried forward for audit-trail. The H3 finding above identifies the one additional surface inside the same SKILL file that was not part of df2-5-2's sweep target (`skipped-frameworks` field-enumeration at line 151 is a Phase 4 sweep target adjudicated as documented residual at Phase 4 close).

### End-to-End Data Flow Analysis

The primary data flow is registry → orchestrator → framework SKILL → artefact → orchestrator (next loop).

**Registry → Orchestrator:** `.context/discovery/frameworks/index.yaml` carries `frameworks` array with `{id, category, status, file}` entries. The orchestrator (`.frameworks/discovery/routes/discovery/SKILL.md` Context Loading step 3) reads this once at startup, plus a registry-shape validator (lines 39–40) that refuses on malformed input. The orchestrator walks the array by registry order, filtering by per-subject state (artefacted from sessions glob, has-synthesis from syntheses listing, foundation-present from existence check). Verified clean: the orchestrator does not pre-load any framework definition or question corpus (line 37 prohibition explicit).

**Orchestrator → Framework SKILL:** The handoff is a slash-command invocation: `/discovery discovery-framework {subject-id} {framework-id}`. Verified consistent: this form appears at the orchestrator SKILL's Lazy-Walk Suggestion Flow Dispatch on acceptance (line 74), Element 2 acceptance dispatch forms (line 99), and Boundaries (line 125). The framework SKILL's frontmatter `argument-hint: <subject-id> <framework-id>` matches. No shared in-memory state; no inline call; no import.

**Framework SKILL → Artefact:** The SKILL writes `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` per Element 3 with the H1 + prose section + separator + YAML appendix (four keys: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`). The commit discipline at Element 4 scopes `git add` to the single artefact path. Verified clean: the SKILL does not invoke any sibling route, does not auto-dispatch to category-retrospective or synthesise-foundation, does not modify the registry or framework definitions.

**Artefact → Orchestrator (next loop):** On control return, the orchestrator reads the just-written artefact's top prose paragraph (single read, sentence-bound extraction) for the between-framework close summary, then runs the lazy-walk against the updated state for the next suggestion. Verified clean against Phase 6 Scenario 2's independently-confirmed content-surface extraction (the orchestrator extracted from `value-proposition-v1.md`'s top paragraph at first-sentence boundary, with the markdown emphasis and backtick code-formatting normalised to plain text).

**Data shape consistency across the new SKILLs:** The framework-id, subject-id, category, file-path conventions are identical between the two new SKILLs. The Element 4 YAML appendix shape is identical between `.frameworks/discovery/routes/discovery-framework/SKILL.md` and `.context/discovery/templates/session.md` (modulo H3 fix). The framework-id-in-filename convention (`{framework-id}-v{n}.md`) is identical at the SKILL's write step, the orchestrator's glob step, and the re-entry probe step.

**Break points found:** Two — both at the dangling-reference layer rather than the structural-data-flow layer:

1. The session template's broken path reference at line 28 (H2) does not break data flow at runtime — the comment is informational, not parsed by any consumer. It does break the documentation chain a new-project user follows when reading the session template after `/discovery init`.
2. The category-retrospective's stale five-key enumeration at line 151 (H3) does not break data flow at runtime — the parser is tolerant of the historical `skipped-frameworks` key. It does mislead future readers of the SKILL prose about what v2 artefacts write.

Neither break-point compromises the structural data flow; both compromise the documentation surface.

### Cross-Phase Consistency

**Three-section spine discipline:** All four phase reviews that have appendices (Phase 1, Phase 3, Phase 4, Phase 5, Phase 6) honour the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) with phase-specific appendices layered after Section 3 and before the final Recommendation. Phase 2's review is the only one without an Appendix structure visible at first read — but it does carry Appendices A through E per the canonical pattern (Three-Element Contract Conformance / Deliberate-Deletion Sweep Verification / Lazy-Context-Loading Commitment / Slash-Command Dispatch Surface Untouched / Acceptance Criteria A2/A3/A7 Supporting Evidence). The discipline held.

**SKILL contract convention:** Both new SKILLs (`discovery-framework` and `discovery` rewrite) follow the praxis SKILL contract: frontmatter with the six required fields, prose body with Philosophy / Context Loading / Pre-init Refusal / Phase-Gated Flow OR Lazy-Walk Suggestion Flow / Element Contract / Boundaries / What This Route Does NOT Do. The conventions are identical at the H2 spine level. Element naming converges on canonical patterns (Re-entry Detection, Coverage-Map Tracking, Session-Artefact Format, Commit Discipline for the per-framework SKILL; Lazy-Walk Suggestion Priority, Acceptance and Deviation Handling, Between-Framework Handoff for the orchestrator).

**Trigger phrase convention:** routes.md's discovery orchestrator entry carries 41 trigger phrases — the documented union of v1 discovery (5 phrases) plus the four deleted category SKILLs (8 + 9 + 9 + 10 = 36 phrases). The discovery-framework entry carries 7 trigger phrases targeting direct invocation rather than the orchestrator-mediated path. Both entries are descriptively consistent with the H3 + bullet-link convention used at Bootstrap, Evolution, and Synthesis sections.

**Lazy-context-loading commitment:** Stated structurally in both new SKILLs at Context Loading, in the orchestrator's Boundaries Read-scope paragraph, in the framework SKILL's Boundaries paragraph. Verified Phase 6 against real runtime read scope across both layers.

**Per-category guidance file naming and shape:** Eight files at the two prescribed paths, all H1 + `## Character` + `## Default ordering`, all single-paragraph-per-H2, all byte-identical pairs. The audience canonical positive case (the oscillation-between-abstraction-and-specificity paragraph) reaches the new file with full lens-by-lens characterisation intact. The positioning registry-order rewrite is the one documented permitted-edit per the discipline. No drift.

### Completeness Check

All ten Acceptance Criteria are MET per Appendix C's per-criterion walk. Two High findings (H2, H3) and one High finding (H1) are recoverable through review-fix mechanics. The deviation budget at plan was 2-3; the actual count is two (per the Phase 5 review's recorded evidence, even though the index.yaml on disk currently shows zero — H4). Both planned-but-deferred items in the spec's Review Triggers are noted as future-session signals to watch, not in-scope work for this spec.

The spec's deliverable scope was clean: SKILL files, guidance files, init updates, routes.md, sweep. No unplanned additions. No planned capabilities dropped. The single planned-but-skipped item (a sequence diagram for the orchestrator-to-framework-SKILL handoff, called out as optional in project-plan.md's Diagram Impact section) remains optional.

Files-updated-consistently check: the concept "discovery-framework" appears in (a) `.frameworks/discovery/routes/discovery-framework/SKILL.md` (created); (b) `.frameworks/discovery/routes/discovery/SKILL.md` Lazy-Walk Suggestion Flow / Element 2 / Boundaries (updated); (c) `.frameworks/discovery/routes.md` Workshop section (updated); (d) `.frameworks/discovery/routes/init/SKILL.md` Lifecycle Role and What This Route Does NOT Do (updated at Phase 4); (e) `.frameworks/discovery/routes/category-retrospective/SKILL.md` pointer updates at Phase 5 df2-5-2. All five touchpoints are consistent.

The concept "category" appears in (a) the new per-category guidance files (created); (b) the orchestrator's Element 1 step 3 conditional read (updated); (c) the framework registry's `category` metadata field (unchanged shape, surviving v1 → v2); (d) init's recursive copy operation list (extended to include categories/); (e) routes.md's Workshop section narrative (rewritten). All five touchpoints are consistent.

### Component Boundary Analysis

The new `discovery-framework` SKILL absorbs the v1 four category SKILLs' workshop-facilitation responsibility. The new `discovery` orchestrator absorbs the v1 category SKILLs' framework-filter-and-ordering responsibility (Phase 2 in v1). The boundary between the two is the slash-command dispatch surface plus the artefact file on disk as the only "return value."

**Overlap check:** No overlap. The orchestrator does not write artefacts, does not facilitate workshop turns, does not invoke the framework SKILL inline (only via slash-command dispatch). The framework SKILL does not walk the registry as a whole, does not pre-load sibling-framework data, does not invoke any sibling route at session close. Both verified at Phase 6 against real runtime read scope.

**Gap check:** No gap. The framework-filter-and-ordering decision-space (which framework to suggest next) lives entirely in the orchestrator's Element 1 lazy-walk priority. The conversational-workshop facilitation lives entirely in the framework SKILL's Phase 2. The cross-handoff at session close (one-line close summary + next suggestion) is the orchestrator's Element 3.

**Stale reference check:** Three stale references found at full-spec close:

1. **H2 / H3 / L1:** The session.md template's broken `discovery-identity` path reference and category-retrospective's stale `skipped-frameworks` field enumeration are documentation-surface stale references. The Boundaries-level L1 (the orchestrator SKILL's slash-command dispatch path naming) is a different stale reference — naming the dispatch surface at a path that does not match the on-disk location, though the intent (untouched) is correct.

The `category-retrospective` SKILL otherwise carries clean v2-shaped references after df2-5-2's pointer updates. The `synthesise-foundation` and `review-questions` SKILLs were verified clean by Phase 4's sweep and Phase 5's residue check.

### Previous Review Integration

Six phase reviews closed: Phases 1 and 4 clean (no REQUEST_CHANGES); Phases 2, 3, 5, 6 went through REQUEST_CHANGES → review-fix → APPROVE. Specific deferrals across phase reviews:

- **Phase 1 review** deferred four template-evolution recommendations (drop `-E` flag from markdown-only and skill-implementation templates; add negative-assertion-and-anti-pattern collision check to skill-implementation; switch OR-pipe multi-term greps to per-term form; consider a `collapse-N-siblings-to-one.md` variant). These are template-catalogue work, not in-scope for this spec.
- **Phase 2 review** repeated three of Phase 1's recommendations with stronger evidence; added a spec-to-prompt cross-check pre-publish step. The review-fix at session-004 remediated the per-category guidance file read gap.
- **Phase 3 review** added two prompt-improvement recommendations to `generator/extraction-targets.md` (registry-vs-v1-ordering divergence pre-noting; Philosophy section pre-classification). REQUEST_CHANGES → review-fix → APPROVE cycle at session-006; no spec-content drift.
- **Phase 4 review** raised L1 (the `skipped-frameworks` field-enumeration at category-retrospective line 151) as a documented residual with a forward-looking suggestion: "A future retrospective-cleanup task may want to refine the sentence to distinguish 'keys the parser tolerates in historical artefacts' from 'keys v2 sessions write'. This is observation-level, not a Phase 4 finding." This deferral has now matured at full-spec close — it is H3 in this review.
- **Phase 5 review** raised M1 (A6 advancement gap) and remediated in review-fix; lessons sharpening for `refactors-replace` (prose-level pointer references as a consumer surface) was noted as optional refinement.
- **Phase 6 review** raised L1 (gate-count phrasing) and L2 (stat precision) as runbook-and-prompt update opportunities, plus three template-catalogue additions (`generator/conversational-validation.md` or `general.md` extension; `evaluator/behavioural-evidence-audit.md` or `prompt-markdown-only.md` extension; `phase-review.md` Phase 6 worked example).

**Fell-through-the-cracks check:** The dual-write retroactive sweep (H1) is the primary cracks-find. Phase 4's L1 deferral to full-spec close is the secondary cracks-find that has now matured to H3. None of the phase-review template-evolution recommendations were applied to template files in this spec's lifetime; they accumulate as Section 3 candidates here.

### Spec Fidelity

The implementation matches the spec at the file-touchpoint level: every file the spec said would change, changed; every file the spec said would not change, did not. Phase budgets ran approximately on plan (Phase 1 4hr complexity / Phase 2 4hr / Phase 3 2hr / Phase 4 2hr / Phase 5 2hr — three sub-tasks / Phase 6 2hr).

**Deviation budget vs actual:** Plan named 2-3 expected deviations. Phase 5 review records two budget-counted deviations (both in df2-5-2 — narrow pointer updates inside `init/SKILL.md` and `category-retrospective/SKILL.md`, applied per the refactors-replace cross-task contract-shift discipline). Both are within-task scope, not substantive content changes. The `tasks/index.yaml`'s on-disk state currently reports zero (H4 — counter is out of sync with phase-review evidence).

**Silent drift check:** None recorded against the AVL. Six rows transitioned Confirmed (A1, A2, A3, A4, A6, A7); one to Refined (A5) with a substantive counterexample naming what the source paragraph describes versus what it does not. No row carries the gestural "Confirmed at Phase 6" without evidence — every row cites specific scenarios, file paths, or behavioural observations.

**Intentional deviations:** The two budget-counted deviations are intentional (recorded with rationale in df2-5-2's progress session and Phase 5 review). No other deviations recorded; no silent additions discovered.

### Process Observations

#### Systemic Friction Points

Three friction patterns surfaced repeatedly across phase reviews:

1. **`rg -E` flag friction.** Surfaced at Phase 1 review (3 occurrences across generator and evaluator process reflections); recurred at Phase 2 review (3 more occurrences); referenced again at Phase 5 review's process-reflection observations. Total: 6+ documented occurrences across two phases and three agents. The CLAUDE.md project pointer names this constraint (`rg uses '-g *.ext' for glob filtering, not '--include='. For literal braces or other regex metacharacters, use 'rg -F'.`), but `templates/evaluator/prompt-markdown-only.md` and `templates/generator/skill-implementation.md` continued to use `-E` in command examples throughout the spec.

2. **Negative-assertion-and-anti-pattern-grep collision.** Surfaced at Phase 1 review (one occurrence — the question-ledger negative assertion in `## What This Route Does NOT Do` colliding with the S6 anti-pattern sweep); recurred at Phase 2 review (one occurrence — the same pattern with question-ledger.yaml in Context Loading must-NOT-read list). Both phase reviews flagged it as a candidate template-level pre-publish reminder; neither was applied to templates in this spec's lifetime.

3. **Inventory-capture via manual transcription gaps.** Surfaced at Phase 4 review's Deviation 1 (synthesise-foundation 3 actual hits vs 1 captured in static-context inventory) and Deviation 2 (category-retrospective 1 hit vs 0 captured). The generator's suggested template fix — use `rg -c` rather than manual hit-by-hit transcription — was noted as a `templates/generator/mechanical-sweep.md` inventory-authoring sharpening but not applied.

#### Phase-over-Phase Improvement

Phase reviews improved across the spec's lifetime in two visible directions:

1. **Appendix structure became more rigorous.** Phase 1's four appendices (Four-Element Contract Conformance / Deliberate-Deletion Sweep Verification / Single-Framework Scope Discipline / A1 Supporting Evidence) established the shape. Phase 3's appendices (Eight-File Presence and Byte-Identity Audit / H1/H2 Spine and Anti-Pattern Sweep / Verbatim-Extraction Parity Audit / A5 Supporting Evidence) followed the pattern but added stronger byte-identity verification (git blob hash inspection). Phase 4's appendices (Sweep Completeness Verification / Init SKILL Count-Arithmetic Consistency Audit / Pair-Symmetry Verification / Out-of-Scope Discipline Verification) added a cross-layer count-parity table. Phase 5's appendices (Six-Route Verification / Init SKILL Integration Audit / Trigger-Phrase Coverage Audit / A6 Assumption Validation Log Advancement) added a fail-finding for A6. Phase 6's appendices (Behavioural-Evidence Reconciliation / AVL Closure Audit / SKILL-Fix Disposition / Spec-Level Acceptance Closure) added the per-row AVL audit table.

2. **AVL discipline became more rigorous.** Phase 1 noted A1 as Pending with structural evidence at "supporting evidence" level (not advancing). Phase 2 noted A2, A3, A7 as Pending with structural evidence (not advancing). Phase 3 noted A5 as Pending awaiting Phase 6's user review. Phase 5 advanced A6 to Confirmed after one review-fix cycle (M1 in Phase 5 review). Phase 6 advanced A1, A2, A3, A4, A7 to Confirmed and A5 to Refined with substantive counterexample. The escalation from "structural evidence" → "advance with evidence" → "advance with counterexample for Refined" tracks a maturing discipline.

#### Step-Specific Patterns

Generator reflections consistently centred on prompt-design ambiguities (gate-count phrasing; spec-to-prompt cross-check gaps; negative-assertion collision; anchor non-uniqueness). Evaluator reflections consistently centred on independent-verification mechanics (`-E` flag friction; OR-pipe multi-term grep; stat precision; verbatim-paste overhead). Documentation reflections were sparse (Phase 6 documentation reflected zero friction; earlier phases reflected handoff-format choices and AVL-edit-uniqueness).

The generator-vs-evaluator split is structural: generators face the prompt's command instructions; evaluators face the live-tool result-parsing. Both surface different aspects of the same template surface. The recurring friction is on the evaluator side (rg flag, OR-pipe, precision) — suggesting that evaluator templates carry more high-velocity friction than generator templates.

#### Prompt Improvement Recommendations

The accumulated template-catalogue recommendations are listed in Section 3 — Specific Recommendations. They are not lessons-system items.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Six lessons were prescribed across the spec's tasks:

- **`conversational-vs-autonomous`** (weight 4, platform) — prescribed at df2-1-1 and df2-2-1. Applied structurally at three load-bearing locations in each SKILL (Philosophy, Boundaries, What This Route Does NOT Do) per Phase 1 and Phase 2 reviews. No discrepancy between claim and evidence; verified in both phase reviews and re-confirmed by the closure-review's Component Boundary Analysis (no inline call between orchestrator and framework SKILL; no shared in-memory state).
- **`deterministic-dispatch-vs-dynamic-execution`** (weight 3, platform) — prescribed at df2-2-1. Applied at two load-bearing locations (Boundaries; cross-section dispatch-form consistency) per Phase 2 review. `git diff` against `.claude/skills/discovery/SKILL.md` confirmed the dispatch surface was structurally untouched. No discrepancy.
- **`refactors-replace`** (weight 4, process) — prescribed at df2-5-2 and df2-5-review. Applied via Deletion-List-as-Authorisation-Contract framing at df2-5-2 per Phase 5 review. The Cross-task contract-shift boundary extension sub-pattern produced the within-task in-scope pointer updates that closed the dangling-reference risk. The lesson is correctly applied; Phase 5 review's sharpening recommendation (extend the lesson's enumerated consumer surfaces to include prose-level pointer references inside surviving markdown documents) is an optional refinement, not a violation.
- **`test-failures-never-out-of-scope`** (weight 5, process) — prescribed at df2-6-1 and df2-6-review. Applied in preventive mode per Phase 6 review (the verbatim-recording discipline; the gate-count discussion grounded in the spec's Problem Statement rather than a strict-reading manufactured FAIL). No SKILL prose fixes needed. Verified by `git diff` showing no SKILL prose changes during Phase 6.
- **`conversational-skill-validation-discipline`** (weight 3, process — newly codified at Phase 6 review-fix close) — prescribed retroactively at df2-6-review. The lesson captures the main-thread-execution discipline plus verbatim-recording contract plus three-layer cross-check pointer pattern used at Phase 6. The lesson now exists at `.context/praxis/lessons/conversational-skill-validation-discipline.md` and is indexed at lessons-index.yaml.

**Discrepancies between prescription and evidence:** None.

**Unprescribed but corroborated by evidence:** Two lessons surfaced in execution without prescription — `sweep-table-in-handoff` (weight 3, process — informed df2-4-1's handoff table shape without being prescribed in the lessons array) and `three-layered-portability-discipline` (weight 3, process — informed Phase 3's portable-seed vs corpus-copy split-Phase-Po treatment). Both informed work as the task-creation handoffs described; neither requires a weight adjustment based on n=1 evidence.

### Suggested Actions

**No new lessons recommended at full-spec close.** Phase 6 already codified `conversational-skill-validation-discipline` (weight 3). The two candidate lessons surfaced at Phase 6 review (simulating-user-input discipline; AVL closure-audit pattern) were correctly deferred — the first is contained inside conversational-skill-validation; the second is a template concern not a lesson concern.

**No weight adjustments recommended.** The five prescribed lessons all applied without discrepancy at their prescribed weights. The `conversational-vs-autonomous` lesson at weight 4 carried the discipline cleanly across two SKILLs (orchestrator + per-framework) at three structural anchor points each — the lesson at its current weight is correctly load-bearing.

**Optional sharpening: `refactors-replace`.** Phase 5 review's noted optional refinement (add "prose-level pointer references inside surviving markdown documents — canonical-source citations, route-identifier mentions, code-block-embedded comments" to the enumerated consumer surfaces in the Discipline section). Single-spec evidence; if a second spec exhibits the same prose-pointer-update shape, the sharpening graduates from optional to recommended. For now, optional.

**No deprecations.** All five prescribed lessons remain accurate.

**No merges.** The lessons cover distinct ground; no overlap warrants consolidation.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

**df2-1-1** (Author discovery-framework SKILL) — generator template `skill-implementation.md` + evaluator `prompt-markdown-only.md` + documentation `standard.md`. Prompt effectiveness strong: the static `generator/context-references.md` reading list pre-empted a discovery round; the seven-reference reads landed clean first-attempt. One iter-1 finding was traceable to a prompt internal-contradiction (line 71 instructed inclusion of "does not write to a question-ledger" while lines 81/112 directed zero-hit on the string) — caught by Phase S6 sweep, resolved cleanly in iter-2 by rephrasing without naming the prohibited term. Validations array correctly empty (markdown-only task per project rule). Evaluator's Phase S extensions (S1-S8 plus P1-P3 plus Q1-Q7) were load-bearing for the structural-deletion-and-collapse audit.

**df2-2-1** (Rewrite discovery orchestrator SKILL) — generator `skill-implementation.md` + evaluator `prompt-markdown-only.md`. Prompt effectiveness strong on the structural-collapse axis: all five named structural changes (delete acknowledge-gate; delete Per-Option Surfacing Notes H2; reshape Three-Element Contract; change dispatch target; introduce three new surfaces) landed cleanly. One iter-1 finding was a spec-to-prompt echo gap (the per-category guidance file read at Element 1 step 3 was named in the spec's Requirements but not echoed into the generator prompt's Step 3 Required Structure list). Caught by Phase Q sub-check 1, fixed cleanly in iter-2 by four surgical Edits.

**df2-3-1** (Author per-category guidance files) — generator `general.md` + evaluator `prompt-markdown-only.md`. Single-iteration pass with no evaluator retry loop. Static `generator/extraction-targets.md` carried per-category source anchors plus a seven-step pre-publish self-verification — load-bearing for the single-iteration pass. Verbatim-extraction discipline held; the one substantive edit (positioning Default ordering rewrite for registry order) was explicitly permitted by the discipline. Byte-identity pair contract held perfectly. Phase Po split into template-half run + context-half skip with documented byte-identity-redundancy rationale — a novel pattern for this task.

**df2-4-1** (Sweep dangling concept references) — generator `mechanical-sweep.md` + evaluator `sweep-verification.md`. Two template departures from project plan (refactor.md → mechanical-sweep.md; prompt.md → sweep-verification.md) both within-catalogue with explicit selection guidance. Three deviations surfaced — two inventory-capture gaps + one arithmetic-consistency consequence — all adjudicated cleanly by the evaluator's Phase Sw. The sweep delivered the expected acceptance contract; the residual `skipped-frameworks` hit at category-retrospective line 151 was documented and deferred to closure-time (now H3 in this review).

**df2-5-1** (Update init SKILL to seed categories) — generator `skill-implementation.md` + evaluator `prompt-markdown-only.md`. Strong anchor compliance: four anchor blocks, one non-uniqueness rejection resolved by adding one prose line of surrounding context. Self-containment re-read caught the "both"→"all three" orphan in scope. Six count-arithmetic consistency checks all passed independently at Phase 5 review's Appendix B.

**df2-5-2** (Delete four category SKILL directories) — generator `refactor.md` + evaluator `prompt-markdown-only.md`. Deletion-List-as-Authorisation-Contract produced a clean four-deletion outcome. V3 cross-grep sweep caught two dangling-reference cases the Phase 4 sweep had missed (one inside init's inline File 2 YAML block; three inside category-retrospective). The generator correctly applied the within-task in-scope sweep per refactors-replace's Cross-task contract-shift boundary extension sub-pattern. Two budget-counted deviations recorded — one of which (H4 above) is currently out of sync with the on-disk index.yaml.

**df2-5-3** (Rewrite routes.md catalogue) — generator `skill-implementation.md` + evaluator `prompt-markdown-only.md`. Strongest anchor compliance: both anchors matched byte-for-byte with no re-derivation. Predecessor Output Runtime-Read Pattern correctly applied. Trigger-phrase migration delivered the documented 41-phrase union.

**df2-6-1** (End-to-end behavioural validation) — generator `general.md` (with conversational-vs-autonomous departure: main-thread execution, no subagent dispatch) + evaluator `prompt-markdown-only.md` (with Phase Behavioural-S extension). The conversational departure was explicitly recorded in the task manifest's customisations list, the generator prompt's role statement, the predecessor-output.md briefing, and the generator-result handoff. Phase Behavioural-S (the five-sub-check verification surface — quote-source / content-surface source / re-entry sort / AVL grounded-citation / cleanup) was load-bearing for the cross-layer verification.

#### Cross-Phase Task Design Patterns

**Prompt quality evolution.** Task design improved visibly across phases. Early-phase prompts (df2-1-1, df2-2-1) had one internal contradiction (question-ledger negative assertion) and one spec-to-prompt echo gap (per-category guidance file read) — both caught at iter-1 and fixed in iter-2. Mid-phase prompts (df2-3-1, df2-4-1) had stronger static-context-file design (extraction-targets.md; frozen-catalogue.md; out-of-scope.md; init-coordinated-edits.md) and pre-publish self-verification disciplines that produced single-iteration passes. Late-phase prompts (df2-5-* and df2-6-1) carried the most rigorous predecessor-runtime-read and cross-task contract-shift discipline; df2-6-1 introduced the conversational-departure pattern explicitly.

**Task-creation handoff usefulness.** All eight implementation tasks plus seven review tasks carry task-creation-result.md handoffs. The handoffs were generally precise about template selections, customisations, lesson prescriptions, and rationale. Phase 4's handoff was particularly detailed (it documented the two template departures from project plan and named the within-catalogue selection guidance that supported them). Phase 6's handoff was novel in documenting the conversational-departure shape explicitly.

**create-next-tasks review loop effectiveness.** The pipeline caught real issues at appropriate phases: Phase 2's spec-to-prompt echo gap; Phase 3's REQUEST_CHANGES; Phase 5's A6 advancement gap; Phase 6's gate-count and stat-precision documentation refinements. The review-fix at each phase was clean and bounded; no review-fix introduced new issues. The four-appendix layered-after-spine shape held at Phase 1, 3, 4, 5, 6 reviews; Phase 2 review used the same shape with sub-appendices A-E rather than the canonical A-D shape.

**Systemic task design patterns.** Three patterns worth naming as catalogue-shape signals:

1. The static-context-file-as-load-bearing-source pattern recurred across phases: `context-references.md` at Phase 1; `context-references.md` again at Phase 2; `extraction-targets.md` at Phase 3; `frozen-catalogue.md` + `sweep-targets.md` + `out-of-scope.md` + `init-coordinated-edits.md` at Phase 4; predecessor-runtime-read at Phase 5; `predecessor-output.md` + `scenario-procedures.md` at Phase 6. Each provided the discipline anchor — catalogue and inventory as load-bearing source, not memory. This is a generalisable pattern.

2. The seven-step pre-publish self-verification pattern (introduced at Phase 3, refined at Phase 4 and Phase 5) consistently pre-empted the evaluator's structural sweeps. Single-iteration passes correlate strongly with this discipline.

3. The Phase Po split-treatment pattern (run against portable seed; skip against byte-identical corpus copy with documented rationale) was novel at Phase 3 and applied 12 times consecutively through Phase 5 — established enough to graduate from "documented rationale" to "skip-by-default for praxis-framework markdown tasks."

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|---------------|----------------|---------------------|
| df2-1-1 | 1 | standard-pipeline.yaml | 5 | None — within catalogue |
| df2-1-review | 1 | review-pipeline.yaml | 4 | phase-review.md with four Phase-1 appendices |
| df2-2-1 | 2 | standard-pipeline.yaml | 6 | None — within catalogue |
| df2-2-review | 2 | review-pipeline.yaml | 5 | phase-review.md with five Phase-2 appendices |
| df2-3-1 | 3 | standard-pipeline.yaml | 8 | None — within catalogue; Phase Po split-treatment |
| df2-3-review | 3 | review-pipeline.yaml | 4 | phase-review.md with four Phase-3 appendices |
| df2-4-1 | 4 | standard-pipeline.yaml | 8 | generator/refactor.md → mechanical-sweep.md; evaluator/prompt.md → sweep-verification.md |
| df2-4-review | 4 | review-pipeline.yaml | 7 | phase-review.md with four Phase-4 appendices |
| df2-5-1 | 5 | standard-pipeline.yaml | 6 | None — within catalogue |
| df2-5-2 | 5 | standard-pipeline.yaml | 7 | None — within catalogue |
| df2-5-3 | 5 | standard-pipeline.yaml | 7 | None — within catalogue |
| df2-5-review | 5 | review-pipeline.yaml | (unspecified) | phase-review.md with four Phase-5 appendices |
| df2-6-1 | 6 | standard-pipeline.yaml | 9 | Generator conversational-vs-autonomous departure; evaluator Phase Behavioural-S extension |
| df2-6-review | 6 | review-pipeline.yaml | 7 | phase-review.md with four Phase-6 appendices |
| df2-review-full | 999 | (this task) | — | Closure-phase three appendices A-C |
| df2-final | 999 | standard-pipeline.yaml | (pending) | (pending) |

### Cross-Phase Template Usage

**Template: `generator/skill-implementation.md`** (used in 5 tasks: df2-1-1, df2-2-1, df2-5-1, df2-5-3, plus implicitly under df2-6-1's `general.md` extension)
- Phase 1: df2-1-1 — followed structure with one prompt internal-contradiction issue (caught, fixed iter-2)
- Phase 2: df2-2-1 — followed structure with one spec-to-prompt echo gap (caught, fixed iter-2)
- Phase 5: df2-5-1 — followed structure with one anchor non-uniqueness (resolved by adding context line)
- Phase 5: df2-5-3 — followed structure with strongest anchor compliance (byte-for-byte first attempt)
- Evolution assessment: poorly-evolved at the `-E` flag command convention (recurred unfixed across Phases 1, 2, 5); well-evolved at the predecessor-runtime-read pattern (introduced explicitly at Phase 2, applied at Phase 5)

**Template: `generator/general.md`** (used in 2 tasks: df2-3-1, df2-6-1)
- Phase 3: df2-3-1 — adapted cleanly for static-markdown verbatim-extraction with 8 customisations
- Phase 6: df2-6-1 — adapted with conversational-vs-autonomous departure (main-thread execution, no subagent dispatch) — first-of-kind for the project at this scope
- Evolution assessment: well-evolved as a fallback for tasks not matching other categories; Phase 6's conversational-departure shape is a candidate for codification

**Template: `generator/refactor.md`** (used in 1 task: df2-5-2)
- Phase 5: df2-5-2 — followed structure with strong Deletion-List-as-Authorisation-Contract discipline
- Evolution assessment: matched precisely; no customisations needed

**Template: `generator/mechanical-sweep.md`** (used in 1 task: df2-4-1)
- Phase 4: df2-4-1 — followed structure cleanly with three deviations all adjudicated as non-remediation findings
- Evolution assessment: matched precisely; two prompt-text refinements suggested (catalogue-text clarification; inventory `rg -c` adoption)

**Template: `evaluator/prompt-markdown-only.md`** (used in 7 tasks)
- Phase 1: df2-1-1 — strong, with `-E` flag friction
- Phase 2: df2-2-1 — strong, with extended Phase S (S1-S9), Phase P (P1-P4), Phase Q (Q1-Q12 plus Lesson Alignment Verification)
- Phase 3: df2-3-1 — strong, with split-Phase-Po treatment novel
- Phase 5: df2-5-1, df2-5-2, df2-5-3 — strong, with one S1 rule wording ambiguity flagged at df2-5-2 (in-scope refactors-replace fixes vs scope drift)
- Phase 6: df2-6-1 — strong, with Phase Behavioural-S extension (5 sub-checks)
- Evolution assessment: poorly-evolved at the `-E` flag command convention; well-evolved at the Phase Po split-treatment pattern (12 consecutive applications across the spec)

**Template: `evaluator/sweep-verification.md`** (used in 1 task: df2-4-1)
- Phase 4: df2-4-1 — Phase Sw1-Sw5 all clean; Sw3 correctly N/A-by-design for paragraph-level deletion
- Evolution assessment: matched precisely

**Template: `review/phase-review.md`** (used in 6 tasks across phases 1, 2, 3, 4, 5, 6)
- Three-section spine preserved verbatim at every phase review
- Phase-specific appendices layered after Section 3 and before final Recommendation
- Evolution assessment: well-evolved at the appendix-after-spine pattern; the Phase 6 review's pattern observations note three template-catalogue additions including a Phase 6 worked example for `phase-review.md`'s Phase-Specific Adaptation section

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|---------------|-------------|-------|----------------|
| Empty `validations: []` array | 8 (all impl tasks) | df2-1-1, df2-2-1, df2-3-1, df2-4-1, df2-5-1, df2-5-2, df2-5-3, df2-6-1 | Already codified at `tasks/index.yaml` `meta.rules` ("Markdown-only tasks have empty validations arrays — the evaluator template handles markdown structural review internally"). No new template change needed; the project-rule is the canonical reference. |
| Phase Po skip with documented rationale | 12 (across all impl tasks) | All impl tasks | Codify default-skip clause for praxis-framework markdown task family at `templates/evaluator/prompt-markdown-only.md` with one-paragraph rationale. Removes the cognitive cost of re-deriving the rationale per task. Phase 5 review's recommendation 3 names this priority as medium. |
| Lesson-prescribed-inline pattern | 5 (df2-1-1, df2-2-1, df2-5-2, df2-6-1, df2-6-review) | — | Already the established pattern via tasks/index.yaml `lessons:` array; no template change needed. |
| Static-context-file as load-bearing source | 6 (df2-1-1 references; df2-2-1 references; df2-3-1 extraction-targets; df2-4-1 catalogue + targets + scope + edits; df2-6-1 predecessor + procedures; df2-6-review predecessor) | — | Pattern-watched-for-recurrence at Phase 3 review; now confirmed as recurring at 6 occurrences across 5 phases. Consider codifying as a `templates/generator/static-context-pattern.md` referenceable convention. |
| Conversational-vs-autonomous generator departure | 1 (df2-6-1) | df2-6-1 | Phase 6 review's recommendation: extend `templates/generator/general.md` with a Conversational-vs-Autonomous Validation section. Single-task evidence; second instance triggers extension. |
| Phase Behavioural-S extension | 1 (df2-6-1) | df2-6-1 | Phase 6 review's recommendation: extend `templates/evaluator/prompt-markdown-only.md` with an optional Phase Behavioural-S section. Single-task evidence; second instance triggers extension. |
| `-E` flag in regex-pattern commands | recurring | df2-1-1, df2-2-1, df2-5-* | Drop `-E` from `templates/evaluator/prompt-markdown-only.md` and `templates/generator/skill-implementation.md`. 6+ occurrences across two phases (Phase 1 + Phase 2) is well above the threshold; the recommendation has accumulated unfixed across the spec. |
| Negative-assertion-and-anti-pattern-grep collision avoidance | recurring | df2-1-1, df2-2-1 | Add a pre-publish reminder to `templates/generator/skill-implementation.md`. Two occurrences across two phases. |

### Composition Diagram Accuracy

Template selections were consistently correct across the spec. Two templates were selected from outside the project-plan's advisory templates (df2-4-1's mechanical-sweep + sweep-verification departure from refactor + prompt); both were within-catalogue and well-justified by template selection guidance. No systematic misselections.

The composition diagram's selection criteria — `skill-implementation.md` for SKILL authoring; `general.md` for static-markdown data files or fallback; `refactor.md` for old-approach removal; `mechanical-sweep.md` for paragraph-level concept sweeps with frozen catalogue — produced correct selections at every dispatch. No diagram-level recommendation.

### Specific Recommendations

**Recommendation 1** (priority: high, scope: cross-template)
- **Templates**: `templates/evaluator/prompt-markdown-only.md` and `templates/generator/skill-implementation.md`
- **Change**: Drop the `-E` flag from all regex-pattern verification commands. Replace `rg -nE '^### Phase [0-9]+'` patterns with literal-prefix `rg -n '^### Phase'`. Where multi-term verification is needed, use per-term `rg -n` calls rather than OR-pipe `rg -n 'a\|b\|c'` syntax.
- **Evidence**: 6+ documented occurrences of `-E`-as-encoding-flag friction across Phases 1 and 2 (Phase 1 generator + Phase 1 evaluator iter-1 + Phase 1 evaluator iter-2 + Phase 2 generator iter-1 + Phase 2 evaluator iter-1 + Phase 2 evaluator iter-2), referenced again at Phase 5 review's process-reflection observations. The CLAUDE.md project pointer already names this constraint; the templates recurrently violate it.
- **Rationale**: This is the highest-priority Section 3 recommendation — it accumulated unfixed across two phases despite explicit phase-review prescriptions at each. Mechanical fix; bounded surface.

**Recommendation 2** (priority: high, scope: single-template)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a pre-publish reminder section stating: "If any negative-assertion text in the SKILL names a surface that the verification grep prohibits, the assertion must be expressed without naming the surface."
- **Evidence**: Phase 1 review's recommendation 3 (the question-ledger negative-assertion collision in `## What This Route Does NOT Do`); Phase 2 review's recurrence (the question-ledger.yaml in Context Loading must-NOT-read list plus `Does not read the question-ledger` in What This Route Does NOT Do).
- **Rationale**: Detectable at prompt-design time; a one-sentence reminder pre-empts the iteration friction. The pattern recurred between phases without template update.

**Recommendation 3** (priority: high, scope: single-template)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a spec-to-prompt cross-check pre-publish step. When the generator prompt's Step 3 Required Structure section lists prescribed elements, the prompt author should verify each spec Requirements clause appears in at least one Step 3 instruction.
- **Evidence**: Phase 2 review's recommendation 2 — the spec's Requirements section named "the orchestrator reads the relevant file when surfacing the first framework of a category as a suggestion" but the generator prompt's Step 3 did not echo this. The result was iter-1 missing the read; evaluator's Phase Q sub-check 1 caught it; iter-2 added it.
- **Rationale**: Pre-empts the iteration cycle for a class of avoidable iter-1 findings.

**Recommendation 4** (priority: medium, scope: single-template)
- **Template**: `templates/evaluator/prompt-markdown-only.md`
- **Change**: Codify the Phase Po default-skip clause for praxis-framework markdown task family with a one-paragraph rationale. Replaces the per-task verbatim rationale embedding with a template-level default.
- **Evidence**: 12 consecutive applications across the spec (df2-1-1 through df2-6-1 plus the four phase-review variants). Phase 5 review's recommendation 3 names this priority as medium.
- **Rationale**: Removes cognitive cost of re-deriving the rationale per task; honours the documented byte-identical project-bound deliverable contract uniformly.

**Recommendation 5** (priority: medium, scope: single-template)
- **Template**: `templates/generator/mechanical-sweep.md`
- **Change**: Two prompt-text refinements to the catalogue-authoring and inventory-authoring guidance: (a) explicitly distinguish "key-name references in field-enumeration lists" from "documented concept surfaces" — adding a one-line clarification ("key-name references in field-enumeration lists that document parser-reads behaviour are documented residuals, not in-scope rewrite surfaces") would remove ambiguity at catalogue-author time; (b) inventory-capture should use `rg -c` count rather than manual hit-by-hit transcription to catch capture gaps at task-creation time.
- **Evidence**: Phase 4 review's Deviation 1 (synthesise-foundation 3 actual hits vs 1 captured) and Deviation 2 (category-retrospective 1 hit vs 0 captured). Both gaps stemmed from manual inventory authoring.
- **Rationale**: Single-task evidence (n=1) but the friction it caused was non-trivial — two of three deviations in Phase 4 traced to this surface. Forward-recordable for next sweep-shaped task to confirm pattern.

**Recommendation 6** (priority: medium, scope: cross-template)
- **Templates**: `templates/generator/general.md` and `templates/evaluator/prompt-markdown-only.md`
- **Change**: Codify the conversational-vs-autonomous validation pattern. Either as a section appended to `general.md` (Phase 6 review's preferred path) documenting main-thread execution, verbatim-recording contract, simulated-user-input vocabulary, and three-layer cross-check pointers; or as an optional Phase Behavioural-S section in `prompt-markdown-only.md` documenting the five-sub-check pattern (quote-source / content-surface source / re-entry sort / AVL grounded-citation / cleanup verification).
- **Evidence**: Phase 6 review's recommendation surfaces the pattern from df2-6-1 as a first-of-kind for the project at this scope.
- **Rationale**: Single-task evidence; second instance triggers full template addition. For now, sectional extension to existing templates per Phase 6 review's preference.

**Recommendation 7** (priority: low, scope: single-template)
- **Template**: `templates/review/phase-review.md`
- **Change**: Add a Phase 6 worked example to the Phase-Specific Adaptation section. The base template currently names the four-appendix shape pattern without a behavioural-validation-phase worked example.
- **Evidence**: Phase 6 review's pattern observation that "the four-appendix layered-after-spine shape was first seen in the Phase 1 and Phase 3 reviews of this spec and is now used three times (Phases 1, 3, 6)" — and the Phase 4/5 reviews also use the pattern with their own appendix sets.
- **Rationale**: Concrete reference for future task authors writing behavioural-validation-phase reviews.

**Recommendation 8** (priority: low, scope: cross-template)
- **Templates**: `templates/evaluator/prompt-markdown-only.md` S1 rule wording
- **Change**: Clarify that "extra M entries" indicate scope drift **except** when documented as in-scope refactors-replace fixes in the generator handoff (in which case they are adjudicated in Phase Q).
- **Evidence**: Phase 5 review's df2-5-2 task assessment surfaced this as a one-line wording refinement opportunity. The evaluator correctly handled it via judgment, but the wording ambiguity could produce false-positive iter-1 tension for future deletion-shaped tasks.
- **Rationale**: One-line wording fix; low-risk, low-effort.

---

## Closure-Phase Analyses

### Appendix A: Dual-Write Retroactive Sweep

Shell verification (executed at this review):

```
cd /data/projects/wp-component-editor/
for N in 1 2 3 4 5 6; do
  test -f ".context/praxis/specs/discovery-framework-v2/reviews/phase-${N}-review.md" \
    && echo "PRESENT: phase-${N}-review.md" \
    || echo "MISSING: phase-${N}-review.md"
done
```

Output:

```
PRESENT: phase-1-review.md
MISSING: phase-2-review.md
PRESENT: phase-3-review.md
MISSING: phase-4-review.md
MISSING: phase-5-review.md
PRESENT: phase-6-review.md
```

Three canonical files present; three missing. Cross-reference against per-task handoffs:

| Phase | Canonical `reviews/phase-N-review.md` | Per-task `tasks/df2-N-review/handoffs/review-result-1.md` | Verdict | Mechanical Fix |
|-------|--------------------------------------|----------------------------------------------------------|---------|----------------|
| 1 | PRESENT (253 lines, full report) | PRESENT (90 lines, pointer-summary handoff) | OK — dual-write held | None |
| 2 | MISSING | PRESENT (309 lines, full report) | GAP — review-fix copies handoff to canonical | `cp tasks/df2-2-review/handoffs/review-result-1.md reviews/phase-2-review.md` |
| 3 | PRESENT (~237 lines, full report) | PRESENT (pointer-summary handoff) | OK — dual-write held | None |
| 4 | MISSING | PRESENT (~313 lines, full report) | GAP — review-fix copies handoff to canonical | `cp tasks/df2-4-review/handoffs/review-result-1.md reviews/phase-4-review.md` |
| 5 | MISSING | PRESENT (~251 lines, full report) | GAP — review-fix copies handoff to canonical | `cp tasks/df2-5-review/handoffs/review-result-1.md reviews/phase-5-review.md` |
| 6 | PRESENT (~308 lines, full report) | PRESENT (pointer-summary handoff) | OK — dual-write held | None |

**Appendix A verdict**: Three GAP entries. Reported in Section 1 as H1. Mechanical fix is byte-identical copy from the per-task handoff to the canonical reviews/ path; review-fix Boundary 1 handles this.

### Appendix B: AVL Closure Audit

Walk all seven rows of `spec.md`'s Assumption Validation Log. Status, Validated When, Validation Method, and Outcome columns audited at full-spec close.

| Row | Status | Validation Method (quote / source) | Outcome grounding | Audit verdict | Finding |
|-----|--------|------------------------------------|-------------------|---------------|---------|
| A1 | Confirmed | "df2-6-1 Scenario 1 (ikigai dispatch against test-v2-fresh, identity category) and Scenario 3 (cx-journey re-entry probe against wp-component-editor, audience category) both ran through the single `.frameworks/discovery/routes/discovery-framework/SKILL.md` file without category-conditional branching; ripgrep for `if category`, `category ==`, `switch.*category`, `case.*identity\|positioning\|audience\|messaging` against the SKILL file returned zero matches" | Names two specific scenarios + ripgrep verification; Outcome explicitly cites the SKILL's category-field-read-for-confirmation-line-only behaviour | OK | None |
| A2 | Confirmed | "df2-6-1 Scenario 1 fresh-subject orchestrator suggestion (ikigai by registry order, with a sentence excerpt from `identity.md`'s `## Character` section orienting the user before dispatch) reached a usable workshop turn without the user needing to re-prioritise the suggestion or invoke a separate ordering gate" | Cites Scenario 1 with specific observation; Outcome explains the v1 Phase 2 gate's role is now carried inline by orchestrator Element 1 step 3 | OK | None |
| A3 | Confirmed | "df2-6-1 Scenario 2 — orchestrator's content-surface extraction against wp-component-editor identified `value-proposition-v1.md` (most-recently-modified by 3.3ms over the next-newest artefact) and surfaced its first-sentence excerpt verbatim from the top prose paragraph" | Cites Scenario 2 + nanosecond stat precision evidence; Outcome enumerates the grounded + re-grounding-useful sub-criteria | OK | None |
| A4 | Confirmed | "df2-6-1 Scenario 2 — orchestrator content-surface extraction against v1-format `value-proposition-v1.md`'s top prose paragraph succeeded with no migration; df2-6-1 Scenario 3 — discovery-framework SKILL re-entry probe against `cx-journey-v1.md` and `cx-journey-v2.md` (both v1-format artefacts) parsed both files' YAML appendices including the `re-entry-markers` and `session-retrospective-notes` keys" | Two scenarios named; Outcome explains the v1 session artefact format survived unchanged plus the `skipped-frameworks` field tolerance | OK | None |
| A5 | Refined | "df2-6-1 Scenario 1 — orchestrator surfaced a sentence excerpt from `identity.md`'s `## Character` paragraph: 'Discovery is a long-arc accretion process rather than a single-shot exercise; re-entry is a first-class concern of this category, not an edge case.' The excerpt is usable as a coaching signal (orients the user to the category's character before the framework session begins) but reads as a meta-paragraph about the framework's lifecycle rather than as identity-category coaching specifically" | Quotes the source excerpt verbatim; Outcome enumerates what the paragraph describes (long-arc accretion, re-entry-as-first-class, write/read scope) versus what it does NOT describe (what identity-as-a-discovery-vector centres vs positioning/audience/messaging vectors) | OK | None — gold-standard Refined-row authoring |
| A6 | Confirmed | "Read of init SKILL pre- and post-edit; confirm no other behavioural drift" + Outcome: "df2-4-1 removed the question-ledger inline write from Step 3 of init/SKILL.md; df2-5-1 added the third recursive copy operation, the Step 2 categories/ directory entry, the Step 4b table row 11, and the Step 5 success-report categories/ entry. File-N-of-M headings remain at 8 (unchanged), the 'eight inline files' prose count is preserved, and no other behavioural surface in init/SKILL.md was modified." | Cites both df2-4-1 and df2-5-1 with specific edits enumerated; Outcome names the behavioural-unchanged-elsewhere sub-criterion | OK | None — Phase 5 advancement, re-confirmed |
| A7 | Confirmed | "df2-6-1 Scenario 1 — orchestrator produced its response against test-v2-fresh reading only registry + sessions-glob + syntheses-listing + foundation-existence-check + one category guidance file (identity.md for step-3 excerpt); did NOT pre-load any framework definition or question corpus. df2-6-1 Scenario 2 — orchestrator produced its response against wp-component-editor reading registry + 14-artefact glob + syntheses listing + foundation check + one most-recent-artefact top paragraph (value-proposition-v1.md) for content-surface extraction; did NOT pre-load any framework definition or question corpus" | Two scenarios named with specific read-scope observations; Outcome explains both layers' bounds plus the slash-command surface as the handoff | OK | None |

**Per-row audit verdict table summary:**

| Row | Audit verdict |
|-----|--------------|
| A1 | OK |
| A2 | OK |
| A3 | OK |
| A4 | OK |
| A5 | OK |
| A6 | OK |
| A7 | OK |

**Appendix B verdict**: All seven rows OK. No row at Pending; no row at any Assumed-confidence level; no row with boilerplate Outcome. A5's Refined verdict carries the substantive counterexample that distinguishes Refined-by-grounding from Confirmed-by-vibe. No findings.

### Appendix C: Spec-Level Acceptance Closure

Walk the spec's Acceptance Criteria block (spec.md lines 132-148). Ten paragraph-bullet criteria identified.

| # | Criterion (summary) | Verdict | Evidence |
|---|---|---|---|
| 1 | New `discovery-framework` SKILL exists with frontmatter, `{subject-id} {framework-id}` arguments, conducts complete per-framework workshop, no category-conditional branching | **MET** | `.frameworks/discovery/routes/discovery-framework/SKILL.md` exists (169 lines); frontmatter carries all six required fields with correct values per Phase 1 review; Phase 6 Scenario 1 + Scenario 3 + ripgrep against the SKILL file return zero category-branching matches per AVL row A1 |
| 2 | `discovery` orchestrator SKILL rewritten per prescribed shape (state-summary + content-surface + suggested-next; no acknowledge-gate; between-framework handoff; category-close suggestion; full-corpus-close three-options; registry-shape validator refuses on malformed) | **MET** | `.frameworks/discovery/routes/discovery/SKILL.md` rewritten in place (+65/-80); Phase 2 review verified each clause; Phase 6 Scenario 1 + Scenario 2 confirmed under behavioural exercise; the recorded responses in `validation-evidence.md` and the SKILL prose contract converged on the same shape per Phase 6 review Appendix A.4 |
| 3 | Four per-category guidance files at `.context/discovery/categories/{identity,positioning,audience,messaging}.md` with H1 + `## Character` + `## Default ordering` | **MET** | All four files present; H1/H2 spine verified at Phase 3 review Appendix B (16 H2 hits across both directories, exact spellings); the prescribed paragraph shape is realised |
| 4 | Four template source files at `.frameworks/discovery/templates/categories/{cat}.md` matching same shape | **MET** | All four files present; byte-identical to context counterparts (git blob hashes match per Phase 3 review Appendix A) |
| 5 | `init` SKILL seeds four categories and excludes question-ledger.yaml; Step 4 verification table and Step 5 success report updated | **MET** | df2-4-1 removed question-ledger seed; df2-5-1 added the third recursive copy + Step 2 directory entry + Step 4b row 11 + Step 5 success-report entry; Phase 5 review Appendix B verified all seven sub-checks independently |
| 6 | Four `.frameworks/discovery/routes/discovery-{cat}/` directories removed | **MET** | df2-5-2 `git rm -r` removed 874 lines; `ls .frameworks/discovery/routes/` returns exactly six directories per Phase 5 review Appendix A |
| 7 | `.context/discovery/templates/question-ledger.yaml` removed | **MET** | Verified absent at this review's filesystem check |
| 8 | `.frameworks/discovery/routes.md` rewritten to list six routes | **MET** | df2-5-3 rewrote Status paragraph and Workshop section; the six-route catalogue lists exactly `init`, `discovery`, `discovery-framework`, `category-retrospective`, `review-questions`, `synthesise-foundation`; `rg -c '^- \['` returns 6 per Phase 5 review Appendix A |
| 9 | Sweep verification: zero ripgrep matches for the five deleted-concept names plus the four deleted SKILL names | **PARTIALLY MET** | Re-ran the canonical sweep at this review (see below). Two live residue hits: `discovery-identity` reference in `.context/discovery/templates/session.md` line 28 (broken path reference); `skipped-frameworks` field-enumeration in `.frameworks/discovery/routes/category-retrospective/SKILL.md` line 151 (documentation-stale). The two are H2 and H3 in this review |
| 10 | Phase 6 behavioural validation outcomes (fresh-subject at-most-one-gate; wp-component-editor three-options shape + content-surface extraction; cx-journey re-entry probe identifies v1 and v2) | **MET** | All three scenarios PASSED per df2-6-1 validation-evidence.md, Phase 6 review Appendix A independent re-verification, and Phase 6 review Appendix D Spec-Level Acceptance Closure |

Canonical sweep re-run at this review (the spec's Acceptance Criterion 9 verification):

```
cd /data/projects/wp-component-editor/
rg -F "question-ledger" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "skip-log" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "skipped-frameworks" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ ONE hit at .frameworks/discovery/routes/category-retrospective/SKILL.md:151

rg -F "multi-framework" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-identity" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ ONE hit at .context/discovery/templates/session.md:28

rg -F "discovery-positioning" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-audience" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-messaging" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits
```

Of the eight greps, six return zero hits as expected; two return one hit each. Classify each:

- **`skipped-frameworks` at `category-retrospective/SKILL.md:151`** — Live, not Archive. The file is currently-readable framework surface a user or executing agent consumes. Phase 4 review documented this as an adjudicated residual and deferred to closure; the deferral has now matured. **Live finding** — H3 above.
- **`discovery-identity` at `templates/session.md:28`** — Live, not Archive. The file is the session-template init scaffolds into new projects; a user invoking `/discovery init` after the spec ships would receive this template with a broken path reference. **Live finding** — H2 above.

Neither sweep miss is Archive (Archive would be commits, progress sessions under the spec's progress/ dir, completed.yaml summary, this spec's own spec.md / project-plan.md / reviews/ files, or per-task handoffs). The two hits are Live cross-spec residue.

**Per-criterion verdict table summary:**

| # | Criterion | Verdict |
|---|-----------|---------|
| 1 | discovery-framework SKILL | MET |
| 2 | discovery orchestrator | MET |
| 3 | Four per-category guidance files | MET |
| 4 | Four template source files | MET |
| 5 | init seeds categories, drops question-ledger | MET |
| 6 | Four category SKILL directories removed | MET |
| 7 | question-ledger.yaml removed | MET |
| 8 | routes.md lists six routes | MET |
| 9 | Sweep verification zero matches across five concepts + four SKILL names | **PARTIALLY MET** (H2, H3) |
| 10 | Phase 6 behavioural validation outcomes | MET |

**Appendix C verdict**: Nine criteria MET; one criterion PARTIALLY MET (criterion 9, due to two live residue hits). H2 and H3 in Section 1 record the gaps. Mechanical fixes are bounded single-character-region edits.

---

## Recommendation: REQUEST_CHANGES

The spec achieved its architectural goal cleanly. Six phases closed with rigorous phase reviews; the AVL transitioned fully with grounded rationale; nine of ten Acceptance Criteria are MET; the two new SKILLs honour the lazy-context-loading commitment and the slash-command dispatch boundary; the per-category guidance files preserve v1's substance with the byte-identity pair contract intact; the post-deletion six-route catalogue is consistent. No Critical findings; no architectural rework required.

REQUEST_CHANGES is recommended for four recoverable mechanical issues:

- **H1**: Dual-Write Retroactive Sweep gap. Three canonical `reviews/phase-{2,4,5}-review.md` files missing; the per-task handoffs carry the full reviews. Mechanical fix: three byte-identical copies. Review-fix Boundary 1 work.
- **H2**: Live cross-spec residue at `.context/discovery/templates/session.md:28`. The session-template init scaffolds into new projects carries a broken path reference to the deleted `discovery-identity` SKILL. Mechanical fix: change `discovery-identity` to `discovery-framework` on line 28.
- **H3**: Live documentation-stale at `.frameworks/discovery/routes/category-retrospective/SKILL.md:151`. The five-key enumeration is now factually incorrect (v2 artefacts write four keys, not five). Mechanical fix: revise the sentence to distinguish v2-current keys from v1-historical keys.
- **H4**: Task index `meta.deviation_tracking` out of sync with Phase 5 review's recorded evidence. The on-disk counter shows zero deviations; Phase 5 review names two budget-counted deviations on df2-5-2; the full-spec review prompt itself names the expected baseline as `current_count: 2, tasks_with_deviations: [df2-5-2]`. Mechanical fix: update the counter and df2-5-2's `deviations: []` array to record the two within-task pointer updates.

All four mechanical fixes are bounded. No semantic content review needed beyond verifying the H2 and H3 line-text revisions read naturally in context. After review-fix lands these four mechanical fixes (and re-runs the canonical sweep to confirm H2 and H3 are clean), the spec's Acceptance Criterion 9 transitions to MET and the spec is ready for `df2-final`.

Eight Section 3 template-catalogue recommendations are surfaced as deferred backlog. None blocks this spec's APPROVE. Recommendations 1-3 are high-priority and applicable to multiple template files; Recommendations 4-8 are medium- to low-priority sectional refinements. These do not require closure-time application — they are template-evolution work for a future coordinated sweep.

No new lessons recommended (Phase 6 already codified `conversational-skill-validation-discipline` weight 3). Optional sharpening for `refactors-replace` (extend enumerated consumer surfaces to include prose-level pointer references) deferred to second-instance trigger.

Once H1-H4 land via review-fix, the spec transitions cleanly to APPROVE and can proceed to df2-final.
