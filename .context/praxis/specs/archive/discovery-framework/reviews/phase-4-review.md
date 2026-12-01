# Phase 4 Review — discovery-framework

**Review date:** 2026-04-24
**Reviewer:** disc-4-review (coding agent)
**Phase scope:** Phase 4 (Category session skill prototype): disc-4-1 (author `discovery-identity` SKILL.md) and disc-4-2 (end-to-end audit of `discovery-identity`).
**Commits in scope:** `e65654a4` (disc-4-1), `d3da42c1` (disc-4-2).

---

## Summary

Phase 4 set out to author the first category session skill (`discovery-identity`) and to audit it end-to-end as the pattern-validity gate for Phase 5 replication. Both tasks passed their evaluators on iteration 1; the authored SKILL.md is structurally complete, portability-clean, and internally coherent; the audit surfaced two medium schema-divergence findings between Element 4's appendix shape and init's session template (key-naming hyphen-vs-underscore and `user-depth-flag` type contradiction) that are not blocking for Phase 5 replication but must be resolved before Phase 6 (category-retrospective) reads artefacts.

The F1 conversational-skill-fidelity check, F2 portability-grep check, F3 four-element-contract check, F4 no-fix-discipline check, and F5 two-pass acceptance audit check all pass cleanly. F6 (Phase 5 replication readiness) is green-lit on the structural pattern, with a conditional requirement that the schema-divergence findings be resolved before or during Phase 5 rather than deferred to Phase 6 (the audit's proposed recommendation). The schema divergence is surfaced as H1 here because replicating the pattern three times without resolving it first multiplies the divergence across four category skills — cheaper to fix at the SKILL.md once and have all four siblings inherit the resolution than to re-align four skills after Phase 5.

**Recommendation: REQUEST_CHANGES.** One HIGH finding requires resolution before Phase 5 begins (the Element 4 vs session-template schema divergence). The remaining findings are MEDIUM and LOW and do not gate Phase 5 on their own.

---

## Changes Overview

### Files created

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` (192 lines) — the category session skill, produced by disc-4-1.
- `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` (109 lines) — the audit deliverable produced by disc-4-2.

### Files modified

- `.context/praxis/specs/discovery-framework/progress/index.yaml` — sessions 13 and 14 appended; `total_sessions` → 14, `last_session` → 14.
- `.context/praxis/specs/discovery-framework/tasks/index.yaml` — disc-4-1 and disc-4-2 status → passed; `next_task` → disc-4-review.

### Task-folder bookkeeping (expected, non-deliverable)

- `tasks/disc-4-1/handoffs/*` — generator-result-1.md, evaluator-result-1.md, documentation-result-1.md, process-reflection-{generator,evaluator,documentation}.md, index.yaml.
- `tasks/disc-4-2/handoffs/*` — same six artefacts plus handoffs/index.yaml update.
- `progress/session-013.md`, `progress/session-014.md` — new session reflections.

### Scope containment

disc-4-1's commit touched only the SKILL.md plus task-folder bookkeeping and progress files. disc-4-2's commit touched only the findings deliverable plus task-folder bookkeeping and progress files — zero modifications to `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `.frameworks/discovery/routes/init/SKILL.md`, `.frameworks/discovery/templates/`, or `.context/discovery/`. No-fix discipline held.

`.context/discovery/` does NOT exist on disk at current HEAD — confirmed by `ls -la .context/discovery` (returns "No such file or directory"). disc-4-2's simulated tree was correctly removed before commit.

---

## Validation Results

| Check | Result | Notes |
|---|---|---|
| Type-check | N/A | No TypeScript modified in Phase 4. |
| Lint | N/A | No lint target configured for markdown-only deliverables. |
| Tests | N/A | No tests for markdown-only skill authoring. |
| Build | N/A | No build target. |

Phase 4 carries `validations: []` for every task per the project-plan's markdown-only scoping. No mechanical checks to re-run.

---

## What's Good

- **Conversational-skill fidelity (F1) is strong.** Four phase gates at lines 63, 71, 83, 93, each with the literal praxis `create-spec` "Wait for user to explicitly approve moving forward" language; Boundaries section at line 174 names main-thread operation and no-sub-agent spawning explicitly; no autonomous-pipeline phrasing leaks into any phase description. The prescribed lesson `conversational-vs-autonomous` is load-bearing and the SKILL.md honours it cleanly.

- **Three-layered portability (F2) is clean.** Confirmatory `rg -i` against the full strip list (`wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up|down|ps|isAccessible`, `docker`, `site/web/app`) returns zero matches against the SKILL.md. The findings.md's single strip-list hit is the per-unit-verdict-table row that documents the audit's own grep pattern — the accepted provenance exception. The prescribed lesson `three-layered-portability-discipline` is applied visibly.

- **Four-element contract (F3) is fully structural.** All four elements present as H3 subsections under `## The Four-Element Contract`: Element 1 names the probe glob, the summary fields, the three routing outcomes with their file-naming implications; Element 2 documents the skip-log YAML shape (which parses cleanly) with the `session-phase` enum, the registry-plus-appendix dual entry, and the no-artefact-for-skipped-framework rule; Element 3 explicitly states v1 behaviour AND explicitly defers CAT-style algorithmic selection as future direction, with rationale; Element 4 names the filename convention, the H1 shape, the `---` separator, and all five appendix keys with per-field shapes documented, plus the multi-framework one-file-per-framework clause.

- **Per-framework facilitator notes are differentiated.** Each of ikigai, dharma, golden-circle, archetypes has a substantive prose paragraph that names framework-specific rhythms (oscillation between circles for ikigai; softer register and values-ranked lens for dharma; inside-out inversion and what-dressed-as-why failure mode for golden-circle; primary-emerges-through-story for archetypes). The notes complement rather than duplicate the framework definition files. Phase 5's replication will naturally produce differentiated notes because the disc-4-1 pattern is structured to invite per-framework specificity rather than boilerplate.

- **No-fix discipline (F4) is clean.** disc-4-2's commit touches zero files under `.frameworks/discovery/routes/discovery-identity/`, `.frameworks/discovery/routes/init/`, `.frameworks/discovery/templates/`, or `.context/discovery/`. The simulated init tree was removed before commit. Init findings (nested-fence, prose-only copy) were correctly routed to out-of-scope observations in findings.md (with disc-3-review ownership named) rather than catalogued as new disc-4-2 findings.

- **Two-pass acceptance audit (F5) survives independent re-verification.** The generator's Acceptance Reasoning section is enumerable — each bullet cites a specific H2/H3 heading, gate location, or YAML shape. Independent spot-check of Boundaries (line 174 carries main-thread-operation and no-sub-agent-spawning; line 180 carries read-only-against-corpus; line 178 carries does-not-run-init; line 182 carries the write-scope statement) and Element 4 (lines 142–158 carry the filename convention, H1 shape, all five appendix keys with field-level documentation, and the multi-framework clause) confirms the handoff's claims hold against file evidence.

- **Audit deliverable quality is high.** findings.md's 11-row per-unit verdict table covers all four phase gates, all four contract elements, pre-init refusal, Boundaries, and portability re-grep. Findings are specific (cite concrete file paths and heading names), severity-calibrated (both MEDIUM, correctly not HIGH because they don't collapse a phase gate or break live session running), and propose actionable fix shapes. The autonomous-vs-live boundary is honoured explicitly ("approximately 40% of the acceptance criteria... requires live facilitation to verify and is not covered by this audit").

- **Process reflection signals healthy execution.** Both generators and both evaluators reported first-try clean runs on portability greps, YAML parses, and structural verifications. Friction was minor (untracked files don't show in `git diff`; heredoc workaround for Write-tool policy in subagent context; parallel-tool-call cancellation when a sibling Bash probe errors). None of these surface structural flaws in the Phase 4 outputs; they are prompt/template refinement signals for template-catalogue recommendations below.

---

## Section 1: Code Findings

### HIGH

**H1 — Element 4 appendix schema diverges from init's session template; resolve before Phase 5 replication, not after.**

*Source:* disc-4-2 findings M-1 and M-2 (the audit's two medium findings), re-evaluated at phase-review severity.

*Symptom:* The SKILL.md's Element 4 documents the YAML appendix with hyphenated keys and specific field shapes (`questions-deployed` with entries `{id, user-depth-flag, confidence-on-answer, follow-up-emerged}`; `lenses-touched`; `skipped-frameworks` with entries `{framework-id, reason}`; `session-retrospective-notes`; `re-entry-markers` shape `{predecessor, continuation-point}`). The init-scaffolded session template at `.frameworks/discovery/routes/init/SKILL.md` File 2 of 9 uses underscore-keyed variants and different field names (`questions_deployed` / `question_id` / `confidence` / `user_depth_flag: {shallow|moderate|deep}`; `lenses_touched`; `skipped_frameworks` / `framework_id`; `session_retrospective`; `re_entry: {extends, entry_point}`). Additionally, `user-depth-flag` is typed as boolean in Element 4 and as three-value enum `{shallow|moderate|deep}` in the template. The template also carries an extra `lens` entry field that Element 4 does not mention.

*Why HIGH (not MEDIUM as the audit calibrated):* The audit's MEDIUM calibration is correct for the single-skill scope — the divergence does not prevent a live discovery-identity session from running, and the SKILL.md's documented shape is internally self-consistent. The phase-review calibration is HIGH because Phase 5 replicates the discovery-identity pattern three times. If the divergence is deferred to Phase 6, Phase 5's three sibling skills (positioning, audience, messaging) inherit whichever source they happen to follow, and the Phase 6 retrospective route has four skills to align with one template instead of one. Fixing at the SKILL.md layer once, before Phase 5 copies it, keeps the replication cost linear rather than multiplicative. This is exactly the pattern-validity gate disc-4-review is here to enforce: "a load-bearing flaw here would propagate; Phase 5 replication readiness is an explicit review dimension" (from this review's prompt).

*Suspected fix location:* Either Element 4 in `.frameworks/discovery/routes/discovery-identity/SKILL.md` (the appendix key descriptions in `### Element 4 — Session-Artefact Format`) or File 2 of 9 in `.frameworks/discovery/routes/init/SKILL.md` (the session template's fenced YAML block). The spec.md Data Models section at lines 90 and related paragraphs uses hyphenated key names (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `re-entry markers`), which points toward Element 4's form being the intended canonical shape. The authoritative source decision is a human-decision gate, not an autonomous one — review-fix should present the decision inline rather than picking one.

*Proposed fix shape:*
1. Decide which source is authoritative (the spec.md Data Models section suggests Element 4's hyphen form).
2. Align the non-authoritative source mechanically: rename underscore-keyed fields, align entry field names (`id` vs `question_id`, `confidence-on-answer` vs `confidence`, `framework-id` vs `framework_id`, `re-entry-markers` vs `re_entry`, `predecessor`/`continuation-point` vs `extends`/`entry_point`, `session-retrospective-notes` vs `session_retrospective`).
3. Resolve `user-depth-flag` type: boolean (Element 4) vs three-value enum (template). The Element 4 prose argues for boolean on the grounds of capturing "whether the user flagged the question as producing depth"; the template's three-value enum captures degree. Either is defensible; pick one and make both sources match.
4. Address the template's extra `lens` entry field: either document it in Element 4 (as a useful cross-reference that saves retrospective corpus lookup) or remove it from the template.
5. Run a confirmatory grep to verify both files use the same key names and entry field names end-to-end.

### MEDIUM

**M1 — `.context/discovery/config/preferences.yaml` key reference: `prompt_for_session_notes_at_close` uses underscore convention while Element 4's appendix uses hyphenated keys.**

*Symptom:* Line 89 of the SKILL.md references `prompt_for_session_notes_at_close` as a preferences key (underscore form), while Element 4's appendix keys are hyphenated. This is a separate issue from H1 but has the same root cause — cross-file schema alignment was not a design-time artefact.

*Severity:* MEDIUM rather than HIGH because preferences.yaml is a separate file from session artefacts and has its own key-naming convention; a mixed convention is defensible if intentional. Flagging as a finding because the mix is probably accidental and resolving it with H1 keeps all three files (SKILL.md, init session template, init preferences.yaml) on a single convention.

*Suspected fix location:* Either the SKILL.md line 89 preferences-key reference or init's File 4 of 9 (or wherever the preferences.yaml template is scaffolded). Human-decision gate required — is the intent one convention throughout or a deliberate per-file distinction?

*Proposed fix shape:* Align the preferences key naming with whichever convention H1 selects. If hyphen wins, rename to `prompt-for-session-notes-at-close`; if underscore wins for preferences specifically, document the distinction in Element 4's preamble.

**M2 — Assumption Validation Log in spec.md does not reflect Phase 4's evidence on A1 (nine-skill surface).**

*Symptom:* `.context/praxis/specs/discovery-framework/spec.md` Assumption Validation Log at line 35 carries A1 ("Nine-skill surface is the right decomposition") as "Pending / -". Phase 4 is the first category skill authored — direct evidence on whether the session-loop pattern survives clean authoring against the praxis create-spec + pause shape sources. The pattern landed cleanly (no heavy adaptation; four-element contract fits as H3 sections; phase gates transfer verbatim; Boundaries section slots in naturally). This is refined-with-qualification evidence — the shape works, but cross-skill schema alignment (H1) was missed, suggesting the nine-skill surface needs a cross-file-schema check as part of its authoring discipline.

*Severity:* MEDIUM (directs a spec update, not an implementation change).

*Suspected fix location:* `.context/praxis/specs/discovery-framework/spec.md` Assumption Validation Log table, A1 row.

*Proposed fix shape:* Transition A1's Current Status to "Refined" with Validated When: 2026-04-24, Validation Method: "Phase 4 authored discovery-identity as the first category skill; pattern borrowed cleanly from create-spec (phase gating) and pause (accumulated-state read); Boundaries and Four-Element Contract land as structural sections without adaptation strain; disc-4-2 end-to-end audit confirmed the autonomously-exercisable surface is sound." Outcome: "Held. Pattern validates; nine-skill surface decomposition survives first-prototype authoring. Noted caveat: cross-file schema alignment (SKILL.md Element 4 vs init session template) was not enforced by the pattern itself and surfaced as a HIGH phase-review finding, suggesting future category-skill authoring needs a cross-source schema-parity check."

This is within review-fix scope per the prompt's "Scope of Assumption Validation Log updates" paragraph (single-row log transition).

### LOW

**L1 — Audit findings.md "Recommendations for successors" lacks formal BLOCK/REQUEST_CHANGES/APPROVE verdict keyword.**

*Source:* disc-4-2 evaluator's Phase P process observation; confirmed by review-level re-read.

*Symptom:* The Recommendations for Successors section in findings.md says "Allow Phase 5 replication to proceed" and "the phase reviewer may formalise this as a pre-Phase-6 condition" — functionally an APPROVE-with-condition but without the formal keyword. The task-creation-result.md required "an explicit BLOCK/REQUEST_CHANGES/APPROVE recommendation to the reviewer."

*Severity:* LOW because the recommendation's intent is clear and actionable, and the phase reviewer is able to route from the substance without ambiguity. Recording as a template-catalogue signal for future audit authoring (see Section 3 below).

*Suspected fix location:* Would be a change to the audit template or the disc-4-2 prompt instruction, not a change to findings.md itself (no-fix discipline on closed audit deliverables). Future audit tasks should add the formal keyword at recommendation time.

*Proposed fix shape:* Add a sentence to `generator/audit.md`'s Recommendations guidance: "State the verdict with one of the formal keywords — BLOCK, REQUEST_CHANGES, or APPROVE — before elaborating the substance. The keyword helps the phase reviewer route; the substance explains why."

---

## Section 2: Lesson Recommendations

### Lesson Alignment Verification (disc-4-1)

**Prescribed:** `acceptance-criteria`, `conversational-vs-autonomous`, `three-layered-portability-discipline`.

**Self-reported:** session-013.md records all three lessons applied, each with specific evidence (structural references in the Acceptance Reasoning section; literal praxis gate language at each of four gates + Boundaries section naming main-thread operation; case-insensitive grep returning zero hits against the full strip list).

**Code evidence:** All three claims verified in the SKILL.md directly. Acceptance Reasoning enumerates the contract structurally; phase gates at lines 63/71/83/93 carry the praxis language verbatim; line 174 names main-thread operation and no-sub-agent spawning; the portability grep returns zero hits. No discrepancies between prescribed, self-reported, and code evidence.

**Verdict:** Lessons correctly applied and correctly self-reported.

### Lesson Alignment Verification (disc-4-2)

**Prescribed:** (empty — `lessons: []`).

**Self-reported:** session-014.md records `lessons_applied: []`, matching the prescribed list. The generator's handoff notes that `out-of-scope-validation` was applied implicitly (the audit explicitly named "Live facilitation not exercisable autonomously" as an out-of-scope observation rather than fabricating coverage) but the lesson was not formally prescribed and the generator did not claim it.

**Code evidence:** findings.md's Out-of-Scope Observations section contains the "Live facilitation not exercisable autonomously" named observation — consistent with the implicit application the generator reported.

**Verdict:** Consistent. The implicit application of out-of-scope-validation is worth considering for Phase 5's disc-5-* audit tasks (if any) as a formally prescribed lesson; see "New lesson candidates" below.

### New lesson candidates

**Candidate: `cross-source-schema-parity` (or similar)** — H1's root cause is that Element 4 (authored in Phase 4) and init's session template (authored in Phase 3) were never cross-checked. The pattern-source lesson is general: any time a new skill documents a schema that overlaps with an init-scaffolded template, a schema-parity check must run before acceptance. This lesson would have prompted disc-4-1's generator to grep init's session template for appendix-key alignment before writing Element 4, catching the divergence at authoring rather than at audit.

*Recommended for:* disc-5-* (positioning, audience, messaging) authoring tasks if their Element 4 sections are to carry the same schema; disc-6-* (category-retrospective, review-questions) authoring tasks if they read session-artefact appendices or framework registry entries.

*Draft summary:* "Skills that document schemas overlapping with init-scaffolded templates must explicitly cross-check schema parity against init's inline file content before Element acceptance. The check catches hyphen-vs-underscore drift, field-rename drift, and type-contradiction drift at authoring time rather than at audit time."

**Existing-lesson augmentation: `acceptance-criteria`** — Phase 4's acceptance-criteria application (structural enumeration of each contract element in the Acceptance Reasoning section) worked cleanly and survived the two-pass audit. Worth noting in the lesson file (if not already present) that the enumeration should include cross-source schema-parity checks when the deliverable describes a schema that another file also describes. This is a refinement, not a new lesson.

*Recommended update scope:* Small clarification paragraph in `.context/praxis/lessons/acceptance-criteria.md`, not a new lesson.

### Lessons already applied well, no change needed

- `conversational-vs-autonomous` — applied cleanly; no refinement needed.
- `three-layered-portability-discipline` — applied cleanly across three layers (prompt directive, authored content, evaluator grep); no refinement needed.
- `out-of-scope-validation` — applied implicitly by disc-4-2; worth considering as a formally prescribed lesson for future audit tasks but the implicit application worked.

---

## Section 3: Template Catalogue Recommendations

### Generator template analysis

**disc-4-1 manifest customisation: combining `generator/skill-implementation.md` with praxis `create-spec` and `pause` pattern sources.**

The manifest explicitly names the combination: base is `generator/skill-implementation.md` (authoring discipline) plus two praxis routes as shape sources (conversational phased dialogue from create-spec, read-accumulated-state from pause). This combination recurs across the discovery framework: Phase 5's three disc-5-* tasks will replicate the same combination three times. Phase 8's discovery orchestrator will combine skill-implementation with review-progress's dashboard pattern.

**Recommendation: promote the combination to a named sub-template `generator/session-skill.md`.** The sub-template inherits from skill-implementation and carries:
- The four-phase session-loop shape (load-subject-and-re-entry, filter-and-order, per-framework-loop, close) as a default structural skeleton.
- The four-element contract skeleton (re-entry, skip-with-reason, coverage, artefact-format) as required H3 subsections.
- The boundaries-section checklist (main-thread, no-sub-agents, phase-gates-required-for-re-entry, category-scope-only, read-only-against-corpus, does-not-run-init, narrow-write-scope).
- The pre-init-refusal three-element shape.
- Pointers at create-spec (for phase gating) and pause (for accumulated state read) as runtime reads with line ranges named.

Phase 5's disc-5-1, disc-5-2, disc-5-3 can invoke this sub-template directly with category substitutions (identity → positioning/audience/messaging, four identity frameworks → the three or four frameworks per category, identity-specific facilitator notes replaced with category-specific seeds). This avoids re-deriving the shape three times and makes the category-scope substitution a mechanical find-and-replace rather than an authoring decision.

**disc-4-2 manifest customisation: `generator/audit.md` adapted with autonomous-vs-live boundary injection.**

The audit template worked cleanly. The autonomous-vs-live adaptation was specific to disc-4-2 because the target was a conversational skill. Phase 6 (category-retrospective audit) and Phase 7 (synthesise-foundation audit, if audited) and Phase 8 (end-to-end flow validation) will each face the same autonomous-vs-live boundary on conversational-skill targets.

**Recommendation: add a section to `generator/audit.md` titled "Autonomous-vs-Live Boundary" that names the discipline explicitly.** The section directs auditors of conversational skills to:
- State the autonomous scope assertion in the deliverable header.
- Record "Live facilitation not exercisable autonomously" as a named out-of-scope observation with the verbatim section title.
- Name the approximate percentage of acceptance criteria that requires live facilitation and is not covered.
- Avoid any narrative that simulates user responses or declares full session acceptance passed.

This makes the boundary a first-class part of the audit template rather than a task-specific adaptation.

### Evaluator template analysis

**disc-4-1 evaluator: `evaluator/prompt-markdown-only.md` with Phase A two-pass audit and Phase Q conversational-vs-autonomous check.** Worked cleanly. Phase A's Pass 2 independent re-read caught no contradictions; the structural requirements (four phase gates, four elements, six Boundaries statements, three pre-init-refusal elements) are enumerable and the evaluator verified each. No changes needed.

**disc-4-2 evaluator: `evaluator/prompt-markdown-only.md` adapted with no-fix-discipline Phase S check and Phase Q autonomous-vs-live honesty check.** Worked cleanly. The S.2 no-fix check correctly verified working-tree cleanliness and zero modifications to the prohibited file set. The Phase Q autonomous-vs-live check correctly confirmed no fabricated live-facilitation coverage. No changes needed for the evaluator template.

### Process-reflection-derived template refinements

**Friction: "git diff on untracked files returns no output."** Both disc-4-1 and disc-4-2 evaluators hit this. The fix is a one-line clarification in the evaluator template: "For iteration 1 (file is new/untracked), use the Read tool instead of git diff to read the deliverable."

**Friction: "Parallel-tool-call cancellation when a sibling Bash probe errors."** disc-4-1 generator hit this once (ls on absent `.context/discovery/` cancelled a sibling Read). The fix is prompt-level guidance: "When pre-authoring checks include a Bash probe for an optional/absent path, run the probe in its own turn — a non-zero exit cancels sibling Reads in the same batch."

**Friction: "Write-tool policy for subagents blocks file writes."** disc-4-2 generator hit this three times (findings.md, generator-result-1.md, process-reflection-generator.md). The fix is template-level guidance: "For deliverables written by subagents, prefer Bash heredoc or cat >> file as the primary write mechanism; the Write tool may be blocked by tool policy in subagent contexts."

**Friction: "Pattern-source reading overhead."** disc-4-1 generator read create-spec (380 lines) and pause end-to-end. The session-skill sub-template recommendation above addresses this by pre-extracting the shape so future generators don't re-derive it.

### Recommendations summary

1. Add new template: `generator/session-skill.md` — combines skill-implementation with create-spec + pause shapes, carries the four-phase skeleton, four-element contract, boundaries checklist, and pre-init-refusal shape. Used by disc-5-1, disc-5-2, disc-5-3 directly.
2. Add section to existing template: `generator/audit.md` "Autonomous-vs-Live Boundary" section for audit tasks targeting conversational skills.
3. One-line evaluator-template clarification: untracked files need Read, not git diff.
4. Prompt-level guidance for generator templates: Bash probe batch-isolation; Write-tool-policy heredoc alternative.

---

## Recommendation

**REQUEST_CHANGES.**

One HIGH finding (H1: Element 4 vs init session template schema divergence) requires resolution before Phase 5 begins. The review-fix task should:

1. Make the authoritative-source decision for the session-artefact appendix schema (Element 4 hyphen form vs init template underscore form; spec.md Data Models suggests hyphen).
2. Align the non-authoritative source mechanically.
3. Resolve the `user-depth-flag` boolean-vs-enum contradiction.
4. Address the extra `lens` field in init's template (document in Element 4 or remove).
5. Align the preferences.yaml key convention (M1) with the same decision.
6. Update the spec.md Assumption Validation Log A1 row (M2).
7. Add the `generator/session-skill.md` sub-template (Section 3.1) OR flag it as a follow-on task to be completed before disc-5-1 begins.

The LOW finding (L1: missing formal verdict keyword) is a template-catalogue signal captured in Section 3 and does not require immediate remediation in findings.md itself.

**Phase 5 replication readiness verdict:** *conditionally green*. The structural pattern in discovery-identity (four phase gates, four-element contract as H3 sections, main-thread Boundaries, per-framework differentiated facilitator notes) is replication-ready — substituting "identity" → "positioning" / "audience" / "messaging" will produce correct semantics. But replicating while H1 is unresolved bakes the schema divergence into three more skills. The H1 fix is cheap (mechanical rename plus one type decision plus one cross-source check); landing it before Phase 5 costs less than resolving four divergent skills at Phase 6.

No task is marked `failed`. disc-4-1 and disc-4-2 both pass on their own scope; the HIGH finding is a cross-phase alignment issue routed to review-fix as the normal REQUEST_CHANGES pathway. Phase 4 review itself completes with this report; the review-fix work (scope: H1 + M1 + M2 + optional template-catalogue advance) is the next action before disc-5-1 can begin.
