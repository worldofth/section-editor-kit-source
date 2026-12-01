# Phase 5 Review — discovery-framework

**Review date:** 2026-04-24
**Reviewer:** disc-5-review (coding agent)
**Phase scope:** Phase 5 (Remaining category skills): disc-5-1 (discovery-positioning SKILL.md), disc-5-2 (discovery-audience SKILL.md), disc-5-3 (discovery-messaging SKILL.md), disc-5-4 (routes.md update).
**Commits in scope:** `e6b09bef` (disc-5-1), `9fb63cac` (disc-5-2), `2f9a834b` (disc-5-3), `ecf05606` (disc-5-4).

---

## Summary

Phase 5 replicated the validated Phase 4 pattern (discovery-identity SKILL.md) across the remaining three category-session skills (positioning, audience, messaging) and brought routes.md's Workshop section into alignment with the now-five authored routes. The primary risk — replication-debt across four siblings inheriting the same pattern — was mitigated by three independent disciplines layered into the disc-5-* prompts: a canonical-source pin sentence in each Element 4, a cross-source schema-parity grep in each evaluator Phase Q, and a stale-identity-reference grep against each new sibling. All three siblings cleared their evaluators (disc-5-1 and disc-5-3 each took two iterations for one narrow finding; disc-5-2 passed first-try; disc-5-4 passed first-try).

The four sibling SKILL.md files are structurally identical (eight H2 sections, four phase H3s under Phase-Gated Session Flow, four element H3s under The Four-Element Contract, Boundaries section with the six required statements, Pre-init Refusal with the three required elements). The Element 4 appendix schema is verbatim-consistent across all four: the same five hyphenated keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`), the same questions-deployed entry shape `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`, the same `high | medium | low` enum, the same re-entry-markers `null | {predecessor, continuation-point}` shape, the same one-file-per-framework multi-framework rule, and the same `{subject, timestamp, reason, session-phase}` skip-log shape. Zero underscore-form drift across the three new files. Zero stale-identity-reference leaks (ikigai / dharma / golden-circle / archetypes) in positioning, audience, or messaging; zero stale-positioning leaks (dunford / jobs-to-be-done / three-word-brief) in audience; and messaging's three-word-brief references are correctly confined to either legitimate three-word-brief-voice mentions or the IS-vs-SOUNDS facilitator note (after disc-5-3 iteration 2 moved the Philosophy-section mention behind category-level framing).

Per-framework facilitator notes are substantive and framework-specific across all three new siblings — none are generic or boilerplate. The cx-journey paragraph in discovery-audience names the user's UX/CX background as licence for deeper facilitation moves. The three-word-brief-voice paragraph in discovery-messaging carries the IS-vs-SOUNDS-split discipline in full (references the deliberate split with positioning's three-word-brief, treats consistency-or-tension as diagnostic, warns against collapsing, distinguishes IS register from SOUNDS register, includes the concrete "bold, direct, uncompromising" IS vs "precise, conversational, dry" SOUNDS example). The Phase 2 disc-2-4 decision to keep three-word-brief and three-word-brief-voice as separate frameworks is preserved.

The routes.md Status paragraph correctly names all five authored routes (init, discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) and the four target-only routes (discovery orchestrator, category-retrospective, review-questions, synthesise-foundation). The Workshop section's `Trigger phrases:` lines are faithful transcriptions of each SKILL.md description's trigger-phrase sets (confirmed by disc-5-4 evaluator: identity 13/13, positioning 14/14, audience 14/14, messaging 15/15). One documentation inaccuracy survives in the parenthetical framework lists in each Workshop route entry (routes.md lines 25, 27, 29 name fewer frameworks than each SKILL.md frontmatter actually scopes).

The substantive code-finding set is small and low-severity: one MEDIUM documentation-accuracy issue in routes.md's parenthetical framework lists, and one MEDIUM template issue (the prescribed appendix-key parity grep pattern in the evaluator prompts does not match the actual file format — it produced silent false-negatives in disc-5-1, disc-5-2, and disc-5-3 that each evaluator had to work around). Both are worth fixing but neither gates Phase 6.

**Recommendation: APPROVE.**

---

## Changes Overview

### Files created

- `.frameworks/discovery/routes/discovery-positioning/SKILL.md` (195 lines) — disc-5-1.
- `.frameworks/discovery/routes/discovery-audience/SKILL.md` (195 lines) — disc-5-2.
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md` (195 lines) — disc-5-3.

### Files modified

- `.frameworks/discovery/routes.md` — disc-5-4 updated the Status paragraph (one line) and the four category route entries' `Trigger phrases:` lines (four lines).
- `.context/praxis/specs/discovery-framework/progress/index.yaml` — sessions 16–19 appended; `total_sessions` → 19, `last_session` → 19.
- `.context/praxis/specs/discovery-framework/tasks/index.yaml` — disc-5-1/2/3/4 all status → passed; `next_task` → disc-5-review.

### Task-folder bookkeeping (expected)

- `tasks/disc-5-1/handoffs/*` — task-creation-result, generator-result x2, evaluator-result x2, documentation-result, process-reflection-{generator,evaluator}, index.yaml.
- `tasks/disc-5-2/handoffs/*` — task-creation-result, generator-result, evaluator-result, documentation-result, process-reflection-{generator,evaluator,documentation}, index.yaml.
- `tasks/disc-5-3/handoffs/*` — task-creation-result, generator-result x2, evaluator-result x2, documentation-result, process-reflection-{generator,evaluator,documentation}, index.yaml.
- `tasks/disc-5-4/handoffs/*` — task-creation-result, generator-result, evaluator-result, documentation-result, process-reflection-{generator,evaluator}, index.yaml.
- `progress/session-016.md` through `session-019.md`.

### Scope containment

Each disc-5-* commit touched only its declared deliverable plus task-folder bookkeeping and progress files. disc-5-4's `git diff --stat` verified by its evaluator reports 5 insertions / 5 deletions against `routes.md` alone; zero SKILL.md files modified. No-fix discipline held across all four tasks.

---

## Validation Results

| Check | Result | Notes |
|---|---|---|
| Type-check | N/A | No TypeScript modified in Phase 5. |
| Lint | N/A | No lint target configured for markdown-only deliverables. |
| Tests | N/A | No tests for markdown-only skill authoring. |
| Build | N/A | No build target. |

Phase 5 carries `validations: []` for every task per the project-plan's markdown-only scoping.

---

## What's Good

- **Cross-source schema parity held across all four siblings.** The five appendix keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`) appear verbatim in each of the four category SKILL.md files; zero underscore-form drift. The `questions-deployed` entry shape `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` is identical across all four. The `high | medium | low` enum, the re-entry-markers null-or-object shape, and the skip-log `{subject, timestamp, reason, session-phase}` shape are each verbatim-consistent. This is the discipline the Phase 4 review's HIGH finding was added to enforce; the canonical-source pin sentence in Element 4 of each new sibling is the visible evidence that `cross-source-schema-parity` was applied.

- **Three-layered defence against replication-debt worked.** Layer 1 (prompt directive naming discovery-identity as canonical), layer 2 (static context file `predecessor-output.md` quoting Element 4 verbatim with file:line pointers), and layer 3 (evaluator Phase Q confirmatory grep) collectively prevented schema drift across three mechanical-substitution tasks. Each of the three new sibling generators independently produced the same Element 4 shape; each evaluator independently confirmed it.

- **Zero stale-identity-reference leaks.** Case-insensitive greps for `identity|ikigai|dharma|golden-circle|archetypes` against each of the three new siblings return only legitimate occurrences (canonical-source pin in Element 4, category-scope enumeration in Boundaries). Zero `positioning|dunford|jobs-to-be-done|three-word` hits in discovery-audience. discovery-messaging's `three-word-brief` references are correctly confined after disc-5-3 iteration 2's remediation moved the Philosophy-section mention behind category-level framing; the IS-vs-SOUNDS split discipline survives on line 172 with full four-element coverage.

- **Per-framework facilitator notes are substantive and framework-specific.** Every paragraph across the nine new facilitator notes (three skills × three frameworks) names a framework-specific failure mode and at least one specific facilitation move, with the relevant lens named. No paragraph would survive a name-substitution test — each would be incoherent if the framework name were swapped. discovery-audience's cx-journey paragraph carries the user's UX/CX background as licence for deeper facilitation moves. discovery-messaging's three-word-brief-voice paragraph carries the IS-vs-SOUNDS-split discipline with the "bold, direct, uncompromising" (IS) vs "precise, conversational, dry" (SOUNDS) concrete example. Cross-recruitment notes name framework relationships without collapsing the frameworks.

- **Three-layered portability discipline is clean across all three new files.** Confirmatory `rg -i` against the full strip list returns zero matches against each of discovery-positioning, discovery-audience, and discovery-messaging SKILL.md files.

- **Trigger-phrase discrimination is strong.** Each new sibling's description-field trigger-phrase set is category-specific and carries both generic and framework-specific anchors (positioning: "dunford" + "jobs-to-be-done" + "jtbd" + "three-word brief"; audience: "ideal-client" + "empathy map" + "cx journey"; messaging: "storybrand" + "value-prop" + "three-word voice"). The category names alone are borderline-generic, but the framework-specific cluster provides the discrimination the routing protocol needs.

- **routes.md trigger-phrase alignment is verbatim-faithful.** disc-5-4's evaluator confirmed exact transcription counts (13/13, 14/14, 14/14, 15/15) across the four category routes. No phrases were dropped or added between SKILL.md description and routes.md entry; ordering is preserved. The Status paragraph correctly names all five authored routes and all four target-only routes and preserves the routing-protocol caveat.

- **Two-pass acceptance audit discipline holds.** Each disc-5-* generator's handoff Acceptance Reasoning section enumerates specific file locations (line numbers for phase gates, H3 headings for elements, Boundaries statements); each evaluator independently re-read the deliverable to verify the claims rather than accepting them. The pattern caught the disc-5-3 Philosophy-section `three-word-brief` mention as a finding rather than letting it through.

- **Process reflections show healthy execution.** All three sibling generators reported clean first-pass writes for the SKILL.md bodies (194 lines each, matching discovery-identity's 192 closely). Friction points were small and systemic (evaluator prompt pattern mismatch, H2 count spec drift, stale-reference grep tension with cross-recruitment mandates) rather than structural flaws — each surfaces as a template-catalogue recommendation rather than a code finding.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — routes.md Workshop-section parenthetical framework lists understate the frameworks each category skill actually scopes.**

*Symptom:* `.frameworks/discovery/routes.md` line 25 describes discovery-positioning as running across "(April Dunford positioning, jobs-to-be-done)" — two frameworks named. The SKILL.md frontmatter at `.frameworks/discovery/routes/discovery-positioning/SKILL.md:3` names three frameworks: "dunford-positioning, three-word-brief, jobs-to-be-done". `three-word-brief` is missing from the routes.md parenthetical. Similarly, line 27 describes discovery-audience as running across "(empathy mapping and related)" — vague; the SKILL.md names three frameworks explicitly (ideal-client, empathy-map, cx-journey). Line 29 describes discovery-messaging as running across "(StoryBrand and related)" — also vague; the SKILL.md names three explicitly (storybrand, value-proposition, three-word-brief-voice).

*Why MEDIUM:* The `Trigger phrases:` lines in routes.md are verbatim-correct (disc-5-4 evaluator confirmed exact transcription), so routing behaviour is not impaired. The inaccuracy is in the prose description a human reader uses to understand which frameworks a category covers. A reader relying on routes.md alone will undercount positioning at two and will have no explicit list for audience or messaging. Because Phase 6 (category-retrospective) will read routes.md to know which category frameworks exist, the undercount could propagate into retrospective prompts that expect two positioning frameworks instead of three.

*Suspected fix location:* `.frameworks/discovery/routes.md` lines 25, 27, 29. Parallel the existing discovery-identity line 23 pattern, which enumerates all four frameworks explicitly ("ikigai, dharma, golden circle, brand archetypes").

*Proposed fix shape:*
- Line 25: "(April Dunford positioning, three-word brief, jobs-to-be-done)"
- Line 27: "(ideal client, empathy map, customer-experience journey)"
- Line 29: "(StoryBrand, value proposition, three-word brief voice)"

This is a small disc-6-* review-fix candidate or a follow-on disc-5-4-style edit; not a blocker.

**M2 — Prescribed appendix-key parity grep pattern in disc-5-* evaluator prompts produces silent false-negatives; every evaluator had to adapt the pattern.**

*Symptom:* The evaluator prompts for disc-5-1, disc-5-2, and disc-5-3 each prescribe a grep of the form `rg -n "^\s*(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers):"` against the SKILL.md files to verify appendix-key parity. This pattern anchors on leading whitespace followed by the key followed by a colon — YAML block-key format. But all four sibling SKILL.md files present the keys in markdown bullet-prose format (``  - `questions-deployed` — an array``, with backticks and no colon directly following the key), so the prescribed pattern returns zero hits against every file. Both the disc-5-1 evaluator (process-reflection, count 2, persisted across iterations 1 and 2) and the disc-5-2 evaluator and the disc-5-3 evaluator independently noted the mismatch and adapted to an alternative pattern (e.g., `rg -o "  - \`(key)\`"`) before confirming parity.

*Why MEDIUM:* The pattern is structurally wrong and silently indistinguishable from the success case. Three evaluators in a row adapted around it, which means each had to run an extra reasoning step and an extra rg invocation; any evaluator that failed to notice the silent empty output would have recorded a false-negative pass (empty diff interpreted as parity confirmed, when actually it is comparing two empty sets). None of the three evaluators fell into that trap, but the prompt is load-bearing enough (phase 5 is the replication-debt-risk phase and the parity check is the primary mitigation) that it should not depend on evaluator-level adaptation.

*Suspected fix location:* The disc-5-* task-creation prompts' evaluator Phase Q section, or the prescribed grep in the review/prompt.md for Phase 5 review. The same pattern appears prescribed in this review's own prompt (Priority 1 checks use `^\s*(key):` form — which is why my own priority-1 greps returned matches only against init's SKILL.md, the one file that actually presents the keys in YAML block form). The finding applies equally to future category-retrospective (Phase 6) evaluator prompts that will verify the same schema parity.

*Proposed fix shape:* In the prescribed grep, use an unanchored pattern that matches the prose bullet format, for example:
```
rg -n "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" {file}
```
Or a two-step pattern that handles both YAML-block and prose-bullet shapes. Alternatively, add a clarifying note in the evaluator prompt stating that the SKILL.md files present keys in prose bullet format and the grep pattern must match that format.

### Low (L)

**L1 — Evaluator prompts specify "nine H2 headings" when the actual canonical count is eight.**

*Symptom:* The disc-5-1, disc-5-2, and disc-5-3 evaluator prompts' Phase S "structural verification" step says "nine H2 headings." The four sibling files (including discovery-identity, which was authored first and is the canonical source) each carry exactly eight H2 headings. All three evaluators independently noted the discrepancy and had to cross-check the canonical source to confirm the count was eight and the prompt spec was wrong. Persisted across both iterations of disc-5-1 and disc-5-3.

*Why LOW:* The count discrepancy is obvious on a one-line grep and each evaluator resolved it quickly; no false-positive finding was recorded. The overhead is small (one extra rg invocation per evaluation). But three evaluators running the same cross-check is a template-level refinement opportunity.

*Suspected fix location:* The task-creation prompts for disc-5-1/2/3 evaluator Phase S (or the shared session-skill template's evaluator section, if a shared source exists).

*Proposed fix shape:* Update "exactly nine H2 headings" to "exactly eight H2 headings" and enumerate them (Philosophy / Context Loading / Pre-init Refusal / Phase-Gated Session Flow / The Four-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do) so future evaluators do not have to derive the enumeration.

**L2 — Stale-reference grep pattern collides structurally with required cross-recruitment mandates.**

*Symptom:* The disc-5-* evaluator Phase Q stale-reference grep pattern is load-bearing for catching accidental copy-paste framework leakage. But the per-framework facilitator notes in discovery-audience and discovery-messaging are explicitly required to carry cross-recruitment sentences naming frameworks from other categories (storybrand recruits ideal-client and empathy-map; value-proposition recruits jobs-to-be-done and dunford-positioning; empathy-map recruits jobs-to-be-done; ideal-client recruits dunford-positioning). Those names appear in the stale-reference pattern. Every disc-5-2 and disc-5-3 evaluator run produced hits that required case-by-case adjudication to confirm each was an intentional cross-recruitment reference rather than a leak. The disc-5-3 iteration 1 finding (the Philosophy-section `three-word-brief` mention outside the IS-vs-SOUNDS facilitator-note paragraph) was the only genuine leak caught — the rest were noise.

*Why LOW:* The guardrail worked as designed at least once (caught the real finding in disc-5-3 iteration 1). But the signal-to-noise ratio is low and each evaluator had to perform multiple disambiguation steps. Template refinement would improve the ratio.

*Suspected fix location:* Same as M2 — the disc-5-* evaluator Phase Q stale-reference grep.

*Proposed fix shape:* Either (a) explicitly exempt cross-recruitment-named frameworks from the zero-hits expectation with a named list in the prompt ("the audience SKILL.md is permitted to name ideal-client, empathy-map, jobs-to-be-done, dunford-positioning in cross-recruitment sentences"), or (b) narrow the grep pattern to only the category-own sibling framework names that should not appear (e.g., for discovery-positioning, the stale-sibling set is only the identity frameworks ikigai/dharma/golden-circle/archetypes, not the positioning category's own frameworks or the audience/messaging cross-recruitment targets). Approach (b) reduces noise more aggressively; approach (a) preserves the broad sweep at the cost of a documented exception list.

### Process Observations

#### Common Friction Points

The three sibling-replication tasks (disc-5-1, disc-5-2, disc-5-3) each hit the same three systemic friction points from their evaluators:

1. **Prescribed appendix-key parity grep pattern mismatch** (M2 above) — persisted across disc-5-1 iterations 1 and 2, recurred in disc-5-2, recurred in disc-5-3. Three independent evaluators adapted the pattern.
2. **H2 count spec drift** (L1 above) — same three evaluators, same cross-check, same resolution.
3. **Stale-reference-vs-cross-recruitment guardrail tension** (L2 above) — disc-5-2 and disc-5-3 evaluators each spent reasoning-step overhead disambiguating required cross-recruitment references from accidental leaks; disc-5-3 iteration 1 evaluator performed the fuller adjudication that caught the genuine line-18 finding.

None of these are task-specific; all three are template-level patterns that recurred predictably across the three sibling tasks. They are ideal candidates for template-catalogue refinement (Section 3 below).

The generators reported one additional friction point worth surfacing as a pattern:

4. **Pattern-source read overhead for later siblings** — disc-5-1's generator read create-spec, pause, the session-skill template, the discovery-identity canonical source, and three framework definition files in the pre-draft phase (nine files in two parallel batches). disc-5-2's generator read the same template plus the canonical sibling plus the just-landed disc-5-1 sibling plus three framework definition files but did not re-read create-spec and pause, noting that the canonical sibling absorbed the pattern sources sufficiently. disc-5-3's generator followed the same pattern and explicitly did not re-read create-spec and pause. For a fourth-plus-sibling task, the pattern-source reads become load-bearing only as a fresh-context fallback — the session-skill template could document this time-saving path.

#### Effective Patterns

- **Static context files over embedded prose.** All three disc-5-* task prompts used static context files (`predecessor-output.md` quoting Element 4 verbatim, `category-context.md` quoting framework definitions and default sequence rationale) rather than embedding the same content inline in the prompt. The generators consistently referenced the static files without paraphrasing them, which kept the schema discipline concentrated at re-readable locations rather than diffused through long prompt prose. This is the layer-2 of the three-layered defence against replication-debt and it worked.

- **Canonical-source pin sentence in Element 4.** Each new sibling carries the pin ("This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding.") at the top of Element 4. This is both a runtime discipline (future readers know where the canonical source lives) and a compact evidence-of-cross-source-schema-parity-application marker. Phase 6's category-retrospective will benefit from reading these pins.

- **Two-pass acceptance audit carried the structural load.** Each evaluator's Pass 1 (handoff substantiveness check) caught gaps — for example, disc-5-3 Pass 1 noted that the handoff did not specifically address the three-word context-aware check as a separate evaluation item, which was the load-bearing check that produced the iteration-1 finding. Pass 2 (independent re-verification) spot-checked line-level claims against the file. The discipline held across all three tasks.

- **Evaluator iteration discipline.** disc-5-1 iteration 2 was a targeted, minimal remediation (one line on user-depth-flag verbatim parity; a handoff claim vs file-line correction). disc-5-3 iteration 2 was a single-line Philosophy-section rewrite. Both iterations were fast and surgical because the iteration-1 evaluator results named a specific remediation path. The audit template's discipline of giving the generator an explicit remediation path held.

#### Prompt Improvement Recommendations

See Section 3 template-catalogue recommendations. The systemic friction points are all template-level.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**disc-5-1 (discovery-positioning)**

- **Prescribed:** `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline`.
- **Self-reported:** session-016.md records `lessons_applied: [acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline, cross-source-schema-parity]` — four lessons applied, one more than prescribed. `cross-source-schema-parity` was applied implicitly (the canonical-source pin sentence and the appendix-key parity grep are its code evidence) even though not formally prescribed in the task's `lessons` field.
- **Code evidence:** All four lessons are visibly applied. The SKILL.md's Element 4 carries the canonical-source pin at line 146. The evaluator's Phase Q runs the appendix-key parity grep. The Acceptance Reasoning in the generator handoff enumerates each element structurally. The portability grep returns zero hits. Two-pass audit discipline caught the iteration-1 user-depth-flag-parity handoff-vs-file drift.

**Verdict:** Lessons correctly applied. The implicit application of `cross-source-schema-parity` is worth formalising (see Suggested Actions below).

**disc-5-2 (discovery-audience)**

- **Prescribed:** `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline`.
- **Self-reported:** session-017.md records `lessons_applied: [acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline, cross-source-schema-parity, cross-category-schema-parity-via-predecessor-read]` — five lessons applied, two more than prescribed. The second extra lesson (`cross-category-schema-parity-via-predecessor-read`) is an acknowledgement that disc-5-2 runtime-read both discovery-identity and discovery-positioning to confirm schema parity across two predecessors, not one.
- **Code evidence:** The canonical-source pin sentence is at line 146. The evaluator's Phase Q runs the appendix-key parity grep against all three existing siblings (not just discovery-identity). All structural elements verified.

**Verdict:** Lessons correctly applied. Same implicit-application note as disc-5-1 for `cross-source-schema-parity`.

**disc-5-3 (discovery-messaging)**

- **Prescribed:** `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline`.
- **Self-reported:** session-018.md records the same five lessons as disc-5-2, with the added detail that both `cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read` were applied against three predecessors now (identity, positioning, audience).
- **Code evidence:** Canonical-source pin at line 146. IS-vs-SOUNDS split in the three-word-brief-voice facilitator note with all four required elements present. Iteration 2 remediation was minimal and surgical.

**Verdict:** Lessons correctly applied. The iteration-1 finding (line-18 Philosophy-section three-word-brief mention) was caught by the two-pass-acceptance-audit discipline's Pass 2 independent re-verification — the lesson demonstrably prevented the finding from landing as an approved defect.

**disc-5-4 (routes.md update)**

- **Prescribed:** (empty — `lessons: []`).
- **Self-reported:** session-019.md records `lessons_applied: []`, matching the prescribed list.
- **Code evidence:** No lesson pattern to verify; the task is a small focused edit and carries no Acceptance Reasoning contract.

**Verdict:** Consistent. No prescribed lesson means no verification is load-bearing.

### Suggested Actions

**Promote `cross-source-schema-parity` from weight 2 to weight 3.**

The lesson file predicts weight-3 promotion "after Phase 6 (category-retrospective) runtime-reads the aligned schema cleanly." Phase 5 is stronger evidence than waiting for Phase 6: the lesson was self-reported applied across three sibling replication tasks (disc-5-1, disc-5-2, disc-5-3), the code evidence in each is the canonical-source pin sentence in Element 4, and the three-layered defence pattern the lesson documents (prompt directive + static context canonical content + evaluator confirmatory grep) worked across all three. No schema drift landed in any of the three new siblings. The Phase 4 review HIGH finding that created the lesson has been demonstrably prevented from recurring.

*Recommended change:* In `.context/praxis/lessons/index.yaml`, bump `cross-source-schema-parity` weight from 2 to 3. Update the lesson file's Validation paragraph to note Phase 5 as the second round of validating evidence.

**No new lessons required.** The systemic friction points from Phase 5 (appendix-key parity grep format mismatch, H2 count drift, stale-reference-vs-cross-recruitment tension) are template-catalogue issues rather than domain lessons; they belong in Section 3 recommendations.

**No lesson deprecations.** All prescribed lessons were demonstrably applied and demonstrably useful in Phase 5.

**No lesson merges.** `cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read` remain cleanly complementary (the former is cross-route parity; the latter is parallel-sibling parity); they both applied in Phase 5 and neither is redundant.

### Lessons Already Applied Well, No Change Needed

- `acceptance-criteria` — structural enumeration in each Acceptance Reasoning section worked cleanly across all three sibling tasks; survived two-pass audit.
- `two-pass-acceptance-audit` — Pass 2 independent re-verification caught disc-5-3 iteration-1's real finding; held across all three tasks.
- `three-layered-portability-discipline` — zero portability hits across all three new SKILL.md files.
- `cross-category-schema-parity-via-predecessor-read` — applied implicitly by disc-5-2 and disc-5-3 (each ran parity checks against two and three predecessors respectively); no refinement needed.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**disc-5-1 (discovery-positioning).** Task-creation-result intent was to be the first sibling replication after the Phase 4 prototype and the canonical reference for disc-5-2 and disc-5-3's schema pinning. Execution matched intent: the SKILL.md is structurally identical to discovery-identity; the canonical-source pin is in place; per-framework facilitator notes are substantive (dunford's competitive-alternatives reframe as the defensive-resist move; three-word-brief's "would a competitor object?" blandness test; JTBD's milkshake-research-style situational discipline). Two iterations — iteration 1 surfaced a narrow user-depth-flag handoff-vs-file drift caught by two-pass-acceptance-audit. Prompt issues were template-level (appendix-key grep mismatch, H2 count drift) rather than task-specific.

**disc-5-2 (discovery-audience).** Task-creation-result intent was to replicate against the audience category's three frameworks, preserve the user's UX/CX background as licence for deeper cx-journey facilitation, and verify schema parity against two predecessors (identity and positioning). Execution matched intent: the SKILL.md explicitly names the UX/CX licence on line 172; the ideal-client → empathy-map → cx-journey sequence has substantive rationale; cross-recruitment to dunford-positioning and jobs-to-be-done is handled correctly. First-try pass — no iteration.

**disc-5-3 (discovery-messaging).** Task-creation-result intent was the load-bearing replication for the IS-vs-SOUNDS split discipline — the three-word-brief-voice facilitator note must preserve the Phase 2 disc-2-4 framework-count decision by carrying the deliberate split visibly. Execution matched intent after iteration 2: the three-word-brief-voice paragraph carries all four required elements (deliberate-split reference, consistency-or-tension-as-diagnostic, warn-against-collapsing, IS-vs-SOUNDS register distinction) with the concrete "bold, direct, uncompromising" (IS) vs "precise, conversational, dry" (SOUNDS) example. Iteration 1 found the Philosophy-section line-18 bleed (a real finding correctly caught by the three-word context-aware check); iteration 2's single-line remediation preserved the pedagogical preview while moving the framework id into the permitted paragraph.

**disc-5-4 (routes.md update).** Task-creation-result intent was a small focused edit (Status paragraph + trigger-phrase alignment across four category routes) with scope containment verified by `git diff --stat`. Execution matched intent: five-line diff, exact trigger-phrase transcription (13/14/14/15 matches), Status paragraph names all five authored + four target-only routes. One small miss (M1: the parenthetical framework lists in three of the four category entries undercount the frameworks) would have been caught by a "routes.md parenthetical framework-list matches SKILL.md frontmatter framework-count" check in the evaluator's Phase Q; no such check was prescribed.

**Cross-task pattern.** All three sibling-replication tasks produced SKILL.md files within 3 lines of each other (194, 194, 194 vs canonical 192). The static context file pattern (predecessor-output.md + category-context.md) delivered the category-specific signal cleanly without requiring per-task prompt rewrites. The session-skill sub-template pattern (recommended in the Phase 4 review) paid off: each disc-5-* task-creation carries "**adapting** `generator/session-skill.md`" in its manifest rather than rebuilding the four-phase + four-element + Boundaries pattern from scratch.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| disc-5-1 | templates/base/standard-pipeline.yaml | generator: adapting session-skill.md; evaluator: adapting prompt-markdown-only.md with cross-source-schema-parity + stale-identity-reference greps; static context files (predecessor-output.md, category-context.md) | Two iterations; iteration 1 user-depth-flag parity finding |
| disc-5-2 | templates/base/standard-pipeline.yaml | Same as disc-5-1 plus second-predecessor runtime-read (disc-5-1's SKILL.md) | First-try pass |
| disc-5-3 | templates/base/standard-pipeline.yaml | Same as disc-5-2 plus third-predecessor runtime-read and IS-vs-SOUNDS four-element check | Two iterations; iteration 1 line-18 three-word-brief leak finding |
| disc-5-4 | templates/base/standard-pipeline.yaml | generator: adapting skill-implementation.md (lighter than session-skill.md); evaluator: adapting prompt-markdown-only.md with Status-paragraph accuracy + trigger-phrase alignment + link-target existence checks | First-try pass |

### Pattern Observations

**Customisation candidates:**

- **`generator/session-skill.md`** — the Phase 4 review added this template. Phase 5 is its validating run. All three disc-5-* tasks adapted it with minimal per-task customisation (static context files for category-specific signal; the template's four-phase + four-element + Boundaries skeleton transferred cleanly). No per-task adaptation pressure to fold into the template itself. Candidate for a small addition: a note in the "When To Use This Template" section that for third-and-later siblings, reading the praxis pattern sources (create-spec, pause) is optional because the canonical sibling absorbs them — this would reduce disc-5-2 and disc-5-3's pre-draft read overhead.

- **Evaluator `prompt-markdown-only.md` Phase Q** — each of the three disc-5-* evaluator prompts used the same adaptation shape (appendix-key parity grep + stale-identity-reference grep + cross-source schema parity grep + canonical-source pin presence check). The shape was prescribed per-task rather than folded into a reusable sub-pattern. This is a candidate for a new named Phase Q variant in the evaluator catalogue or a dedicated section in the session-skill template (since all three adaptations paralleled the sibling-replication archetype).

**Context removal candidates:** None observed. Each context file surfaced in the disc-5-* task folders was used by the generators.

**Optional step candidates:** Pattern-source read of create-spec and pause was skipped by disc-5-2 and disc-5-3 generators without loss — see Common Friction Points item 4. Candidate for "optional-by-default for third-and-later sibling tasks" in the session-skill template's pre-draft instructions.

**Handoff format candidates:** None observed; handoff format held cleanly across the phase.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template:** The prescribed appendix-key parity grep in disc-5-* evaluator prompts (and by extension this phase-review-prompt's Priority 1 check).
- **Change:** Replace the `^\s*(key):` pattern with an unanchored prose-bullet-format pattern, e.g., `\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\``, or prescribe a two-step pattern that handles both YAML-block and prose-bullet shapes. Alternatively, add a note: "SKILL.md files present appendix keys in markdown prose bullet format (`` - `key` — description``), not as YAML block keys. The grep pattern must match the prose bullet format. Silent empty output indicates a pattern mismatch, not parity confirmation."
- **Evidence:** Three disc-5-* evaluators independently adapted the pattern (disc-5-1 iterations 1 and 2, disc-5-2, disc-5-3 iteration 1). Each one flagged the issue in process-reflection-evaluator.md. Risk of silent false-negative is real — empty sort-u output is indistinguishable from parity confirmation.
- **Rationale:** Prevents future Phase 6 category-retrospective evaluators (and any subsequent sibling-replication evaluators) from inheriting the same silent-false-negative risk on the load-bearing schema parity check.

**Recommendation 2** (priority: medium)
- **Template:** The Phase S "nine H2 headings" spec in disc-5-* evaluator prompts.
- **Change:** Update "exactly nine H2 headings" to "exactly eight H2 headings" and enumerate them explicitly: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / The Four-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do.
- **Evidence:** Three evaluators had to cross-check the canonical source to resolve the discrepancy. Process-reflections from disc-5-1 (persistent across iterations), disc-5-2, and disc-5-3 all note it.
- **Rationale:** Trivial fix that eliminates a recurring cross-check overhead.

**Recommendation 3** (priority: medium)
- **Template:** The stale-identity-reference grep in disc-5-* evaluator Phase Q.
- **Change:** Either (a) exempt cross-recruitment-named frameworks from the zero-hits expectation by documenting them explicitly in the prompt per target category, or (b) narrow the grep to only the sibling-category framework ids that should not appear (for positioning, only `ikigai|dharma|golden-circle|archetypes`; for audience, only those four plus any positioning-only frameworks that audience should not name as primary; for messaging, the sibling-category sets minus any framework explicitly used as a cross-recruitment target).
- **Evidence:** disc-5-2 and disc-5-3 evaluators each spent reasoning overhead adjudicating required cross-recruitment references against the zero-hits guardrail. disc-5-3 iteration 1 did catch a genuine leak (line 18 Philosophy section), so the guardrail has real value — but the signal-to-noise ratio is low.
- **Rationale:** Approach (b) reduces noise more aggressively and keeps the guardrail focused on the failure mode it was designed to catch (accidental copy-paste of the canonical sibling's category-specific content).

**Recommendation 4** (priority: low)
- **Template:** `.context/praxis/templates/generator/session-skill.md` (the new session-skill template authored in the Phase 4 review-fix).
- **Change:** Add a note in the "When To Use This Template" or "Pointers at Pattern Sources" section that for third-and-later sibling tasks, reading the praxis pattern sources (create-spec, pause) is optional because the canonical sibling has absorbed the patterns fully. Reading the canonical sibling's full file plus any prior sibling's Element 4 in full is sufficient pre-draft context.
- **Evidence:** disc-5-2 and disc-5-3 generators independently skipped the pattern-source reads and reported no loss of signal (process-reflection-generator.md for both).
- **Rationale:** Small template refinement that reduces pre-draft read overhead for Phase 5 and beyond (Phase 8 orchestrator will also be a sibling-ish task in this category).

**Recommendation 5** (priority: low)
- **Template:** The disc-5-4 archetype evaluator Phase Q (or future routes-index-update task evaluator sections).
- **Change:** Add a check: "For each category route entry, the parenthetical framework list in the description prose must match the framework count and names scoped by the SKILL.md frontmatter's description field."
- **Evidence:** M1 finding — routes.md undercounts the positioning frameworks (two of three named) and uses vague "and related" phrasing for audience and messaging. disc-5-4 evaluator Phase Q verified trigger-phrase alignment but not parenthetical framework-list alignment.
- **Rationale:** Routes.md is read by retrospective routes downstream; Phase 6's category-retrospective for audience and messaging will benefit from an accurate framework list already being in routes.md.

---

## Recommendation

**APPROVE.**

All Priority checks pass:

- **Priority 1 (cross-source schema parity):** All four sibling SKILL.md files carry the same five hyphenated appendix keys, the same questions-deployed entry shape, the same enum for confidence-on-answer, the same re-entry-markers null-or-object shape, and the same multi-framework one-file-per-framework rule. Zero underscore-form drift. Zero skip-log schema drift. Each new sibling carries the canonical-source pin in Element 4.
- **Priority 2 (stale-identity-reference):** Zero leaks of identity-category framework ids in positioning, audience, or messaging. Zero leaks of positioning-category framework ids in audience. discovery-messaging's three-word-brief references are correctly confined to the IS-vs-SOUNDS facilitator note after iteration 2.
- **Priority 3 (per-framework facilitator notes):** All nine new facilitator notes are substantive and framework-specific with a named failure mode, a specific facilitation move, and the lens named. The cx-journey paragraph names the user's UX/CX background as licence for deeper facilitation. The three-word-brief-voice paragraph carries the IS-vs-SOUNDS-split discipline in full with the concrete example.
- **Priority 4 (trigger-phrase discrimination):** All three new trigger-phrase sets are category-specific and discriminating thanks to the framework-specific anchors.
- **Priority 5 (routes.md trigger-phrase alignment):** Verbatim transcription confirmed by disc-5-4 evaluator (13/14/14/15 matches).
- **Priority 6 (Status paragraph accuracy):** Names all five authored routes and all four target-only routes; preserves the routing-protocol caveat.
- **Priority 7 (lesson alignment):** Prescribed lessons all applied cleanly; `cross-source-schema-parity` was applied implicitly across all three replication tasks as the layer-2 discipline backing the canonical-source pin sentences.

The two MEDIUM findings (M1 routes.md parenthetical framework-list inaccuracy, M2 prescribed appendix-key parity grep pattern mismatch) are both non-blocking for Phase 6:

- M1 is a small disc-6-* fix-up candidate; it does not affect routing (trigger phrases are correct) and retrospective routes do not depend on the parenthetical lists for framework enumeration (the SKILL.md frontmatter is the source of truth, and Phase 6's retrospective reads the SKILL.md directly).
- M2 is a template-catalogue refinement; the three Phase 5 evaluators all worked around it successfully and the underlying discipline held end-to-end, so no corrective action is needed against any of the four authored SKILL.md files.

The two LOW findings (L1 H2 count spec drift, L2 stale-reference-vs-cross-recruitment tension) are both template-catalogue refinements with zero impact on the authored deliverables.

No task is marked `failed`. disc-5-1, disc-5-2, disc-5-3, and disc-5-4 all pass on their own scope; the findings are template-catalogue signals rather than defects in the Phase 5 outputs.

**Phase 6 readiness verdict:** *green.* Phase 6 will author category-retrospective and review-questions against the four Phase 5 session-artefact schemas. The four SKILL.md files describe the same schema verbatim, which is the pre-condition Phase 6 needs. Phase 5's replication-debt risk has been contained; the three-layered defence (prompt directive + static canonical context + evaluator confirmatory grep) held across three sibling replications without producing a single schema-drift finding.
