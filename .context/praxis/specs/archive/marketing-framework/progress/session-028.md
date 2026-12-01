## Session 28 - 2026-07-22T00:00:00Z

### Task: mf-7-review - marketing-framework: Phase 7 review-fix (Corpus Evolution)

**Status**: passed
**Type**: review-fix
**Complexity**: 1 hr

### Scope honoured (from human-decision-result-1)

- **Decision 1: APPROVE** — no code findings at any severity (Critical/High/Medium/Low all empty). Nothing routed to review-fix for code remediation; the two Phase 7 SKILL deliverables (`category-retrospective/SKILL.md`, `review-questions/SKILL.md`) were NOT touched.
- **Decision 2: Lessons** — no lesson recommendations. Section 2 recommended no new lessons and no weight change; `cross-category-schema-parity-via-predecessor-read` (w4) held correctly across mf-7-1 and mf-7-2. No lesson index or detail file edited.
- **Decision 3: Template catalogue** — T1 and T2 both APPROVED, applied inline in this pass.
- **AVL**: no row movement — A3 (shared corpus across instances) and A7 (hard-discovery / soft-brand gate posture) are touched by both routes but their closing evidence is Phase 8's behavioural surface; both correctly remain Pending. No ratification line required.

### What was done

No code fixes: Decision 1 was APPROVE with an empty findings set at every severity. This review-fix pass is therefore template-catalogue-only (plus this progress record). Both recorded template recommendations applied inline:

**T1 (priority: low)** — `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Added a new `### Adaptation-Completeness Donor-Vocabulary Census: The Standing Fourth Legitimacy Class` subsection under Phase P (Pattern-Parity), placed after the Negation-Prose Disambiguation section (line 225). It names the recurring three-class carve-out set for a brand-donor adaptation census (donor-artefact prefix / soft-gate consumption / donor-path pins), then adds the standing **fourth legitimacy class** — "task-mandated re-keying disclosure sentences (a required 'this structure replaces the donor's X' statement)" — and directs the evaluator to confirm such sentences against the generator prompt's explicit instruction rather than treating them as residue. A census line matching this fourth class AND traceable to a generator-prompt-mandated disclosure is `LEGIT (mandated content)`, not a finding. Names the mf-7-1 origin (evaluator had to open the generator prompt to confirm lines 201/209/211 were mandated re-keying disclosure because the three named classes did not literally cover them).

**T2 (priority: low)** — `.context/praxis/templates/generator/session-skill.md`. Added a new `## Grep-Census Count Semantics` H2 section after the Acceptance Reasoning Enumeration section (line 159). It directs a generator reporting a `rg -n` census (canonically the residual-donor-vocabulary census) to report the **count of matching lines** (the number of `rg -n` line-number prefixes), NOT total substring occurrences, since the two diverge when a single line carries the token more than once. Directs the generator to state the semantic explicitly in the handoff ("N matching lines per `rg -n`") and notes the convention holds for any prompt asking for a `rg -n` census. Names the mf-7-1 origin (generator reported "Eleven lines" where the live `rg -n` returns 10 — one line carried 5 `brand` substrings).

**Composition-diagram sync**: reviewed, no change needed. Both T1 and T2 are in-place guidance additions to two existing, already-catalogued template files (`evaluator/prompt-markdown-only.md`, `generator/session-skill.md`); no template file was created, renamed, removed, or had its purpose/applicability materially changed, so `templates/composition-diagram.md` requires no update. Both files remain documented at their existing subsections (composition-diagram.md lines 68 and 852) and in the Template Reference list (lines 1114, 1144).

### Files changed

- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1: new Phase-P subsection "Adaptation-Completeness Donor-Vocabulary Census: The Standing Fourth Legitimacy Class" (line 225).
- `.context/praxis/templates/generator/session-skill.md` — T2: new H2 section "Grep-Census Count Semantics" (line 159).

### Validations

No mechanical validations apply — every touched file is markdown praxis-template infrastructure; no runtime source under `src/` or a plugin tree changed, so no closure gate re-run is triggered. Per the established mf-1..mf-6 convention (`validations: []`), the verification surface is the review's independent grep suite, re-run scoped to what was touched. Because Decision 1 was APPROVE with no code fixes, the two Phase 7 SKILL bodies were NOT touched, so the SKILL-scoped suites (Appendix A adaptation-completeness greps, Appendix B schema-parity + cross-sibling reconciliation + provenance-marker presence/absence, gate-count checks mf-7-1 three / mf-7-2 per-operation, refusal closing-sentence counts, mf-7-2 `subjects/`-negation-prose-only check) hold unchanged from the review's independently-re-run PASS; nothing on the route bodies moved to re-run.

- **Scope containment (`git status`)**: the two Phase 7 route SKILL bodies (`category-retrospective/SKILL.md`, `review-questions/SKILL.md`) are ABSENT from the working-tree diff. Only the two template files plus task-folder bookkeeping (handoffs, this progress record, progress index) appear. PASS.
- **Portability grep (both touched template files)**: `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app'` on the two files returns only PRE-EXISTING hits, all outside my additions (the WordPress Plugin-Active Verification section and the Phase Po grep-pattern examples, which legitimately name the project's own identifiers as praxis-framework infrastructure). My T1 and T2 additions reference only task IDs (`mf-7-1`) and donor/framework names (`brand`), zero project identifiers. PASS (project-bound praxis-template content; Phase Po default-skip applies).
- **Template-edit landmarks**: both additions present and well-formed — T1 anchor `### Adaptation-Completeness Donor-Vocabulary Census: The Standing Fourth Legitimacy Class` (prompt-markdown-only.md:225) with the "standing fourth class" directive (line 231); T2 anchor `## Grep-Census Count Semantics` (session-skill.md:159) with the "count of matching lines … NOT the total substring occurrences" directive (line 161). PASS.
- **Coordination-note sweep**: the review's base-step-9 sweep found no live open notes registered by Phase 7; nothing to disposition. Confirmed unchanged — this pass registered none.

### Escalations / follow-on

None. Decision 1 was APPROVE (no code findings), so no fix touched the Phase 7 SKILL deliverables, no prior-phase surface, no cross-sibling schema wave, and no cross-describer wave. Both template edits are prompt-infrastructure additions outside the deliverable surface. No follow-on task, no sub-phase.

### Lessons Applied

Task `lessons` array is empty. No lessons prescribed for the review-fix step; none applied. (Decision 2 confirmed no lesson changes.)

### Next action

Route to the Phase 7 documentation/closure step to record the phase-review pass and advance the phase boundary to Phase 8 (behavioural validation). A re-review is not required — there were no code fixes (Decision 1 APPROVE); the only changes are two low-priority praxis-template guidance additions outside the deliverable surface, and scope-containment + portability + landmark checks all pass.

---
