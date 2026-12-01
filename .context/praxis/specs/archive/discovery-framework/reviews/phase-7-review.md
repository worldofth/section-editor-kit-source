# Phase 7 Review — discovery-framework

**Phase**: 7 (Synthesise-foundation route)
**Tasks reviewed**: disc-7-1 (synthesise-foundation), disc-7-2 (routes.md update)
**Review type**: initial review (no prior phase-7-review.md)
**Verdict**: **APPROVE**

---

## Context loaded

- Task index: disc-7-1 (passed, no deviations), disc-7-2 (passed, no deviations), disc-7-review (pending — this review).
- Progress sessions: session-024 (disc-7-1, type standard, lessons_applied: acceptance-criteria, three-layered-portability-discipline), session-025 (disc-7-2, type standard, lessons_applied: empty).
- Handoff artefacts: both tasks' task-creation-result, generator-result, evaluator-result, documentation-result, and process-reflection-* files read in full. disc-7-1 passed first iteration with zero findings. disc-7-2 passed first iteration with zero findings.
- Git range: `bd7c72b2..b6d01686` — two commits, `[disc-7-1]: feat - Author synthesise-foundation SKILL.md` and `[disc-7-2]: chore - Update routes.md for Phase 6 and Phase 7 authoring`.
- Lessons: `acceptance-criteria` (weight 4), `three-layered-portability-discipline` (weight 3), `cross-source-schema-parity` (weight 4 — promoted in Phase 6 review), `cross-category-schema-parity-via-predecessor-read` (weight 2), `two-pass-acceptance-audit` (weight 2), `conversational-vs-autonomous` (weight 4).
- Canonical schema source: `.frameworks/discovery/routes/init/SKILL.md` lines 290–368 (File 4 of 9 — brand-foundation template).
- Phase 6 sibling shapes: category-retrospective and review-questions SKILL.md (eight-H2 element shape).
- Phase 6 review precedent: APPROVE, weight promotion of `cross-source-schema-parity` from 3 → 4. Phase 7 inherits and is the next reality test.
- Spec assumption A6 (Foundation regeneration as proposal-with-acceptance preserves phrasing): Pending in spec.md — Phase 7 is the first authoring-time reality test.

---

## Code Findings

### Critical

None.

### High

None.

### Medium

**M1 — Spec Assumption Validation Log row A6 unchanged after Phase 7 authoring**

`.context/praxis/specs/discovery-framework/spec.md` row A6 ("Foundation regeneration as proposal-with-acceptance preserves phrasing") remains marked `Pending` with no observation. Phase 7 produced the route that operationalises A6: regeneration-preservation discipline (Element 2's three rules) is now authored verbatim, the conflict-pause language is in place at two locations (lines 104 and 132), and the discipline mirrors praxis `review-spec`'s update-without-discarding-prior-refinement pattern (line 136). Authoring-time evidence for A6 is positive — the discipline holds in the SKILL.md without weakening at any of the three rules, the canonical-source pin is clean against init File 4, and no schema-tightening deviation surfaced during authoring.

The Phase 6 review surfaced the symmetric issue for A2 and noted that the disc-7-review (this review) could update the row. The fix is a small edit to spec.md, not a code change. Recommend updating A6 status to "Refined" with a short observation citing session-024's clean handoff and the Element 2 prose form.

(Phase 6 review left A2 in the same state and recommended deferral; both A2 and A6 should ideally be updated together in a hygiene pass before Phase 8 begins.)

### Low

None.

---

## Priority verification log

### Priority 1 — Regeneration-preservation discipline correctness

All three rules stated explicitly in Element 2 (lines 124–137) in their strong, non-weakened form:

- **Rule 1 (line 128–129)**: "First, propose changes-only against the existing file rather than full replacement. The Phase 2 proposal is a section-by-section diff..." Strong form. PASS.
- **Rule 2 (line 130–133)**: "Second, preserve any section the user has edited unless the source category synthesis has demonstrably moved. 'Demonstrably moved' means the synthesis file's content has changed since the foundation's last write — not just the file's modification time." The mtime-vs-content qualification is explicit, anchoring the runtime check to content diff. Strong form. PASS.
- **Rule 3 (line 134–137)**: "Third, pause for explicit human adjudication on conflict... The skill does not silently overwrite. The skill does not heuristically reconcile. This pause is the anchor of the regeneration-preservation discipline. Heuristic resolution would erase the human's voice and is the failure mode the discipline exists to prevent." Strong form, anti-patterns named explicitly. PASS.

**Conflict-pause language grep** `rg -in "pause|adjudication|silent overwrite|heuristic"`: three hits (lines 104, 132, 136) all in positive contexts (no silent overwrite, no heuristic reconciliation). PASS.

**Anti-pattern grep** `rg -in "automatically merge|auto-merge|auto-reconcile|silently overwrite|smooth.+conflict"`: zero hits in any positive context. The "silently overwrite" appearances at lines 104 and 132 are in "Do not silently overwrite" / "does not silently overwrite" anti-form. PASS.

**Update-mode behaviour spelled out in Phase 2 (line 94)**: "Update mode (existing foundation present): present a section-by-section diff against the existing foundation rather than a full replacement." The diff-against-existing logic is named explicitly with the four-part comparison structure (existing section → current synthesis → has synthesis changed → propose new language only if change warranted). Phase 2's diff logic is internally consistent with Element 2's three rules. PASS.

### Priority 2 — Cross-source schema parity (against init File 4)

**Eight foundation H2 names in Element 1** `rg -n "Brand purpose|Positioning statement|Audience|Core message|Brand narrative|The three words|Next steps|Provenance"`: all eight names appear in Element 1's body at line 118 in exact order: "Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance." PASS.

**Nested H3 names under "The three words"** `rg -n "### Positioning|### Voice"`: zero hits as section H3s of synthesise-foundation's SKILL.md (correct — these are not headings of the SKILL.md itself). The H3 names are referenced in Element 1's body at line 118: "Under 'The three words', there are two H3 subsections in this order: Positioning, Voice." Both names present in Element 1 prose. PASS.

**Canonical-source pin** `rg -n "init/SKILL\.md.*File 4|File 4 of 9"`: one hit at line 120: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."* All three required components present: init/SKILL.md path in backticks, "File 4 of 9" marker, "any drift is a finding" tail. PASS.

**Anti-check for IS-vs-SOUNDS collapse**: line 118 explicitly preserves the contrast: "The IS-vs-SOUNDS contrast between these two H3 subsections is preserved deliberately — the brand holds the contrast between what it IS and how it SOUNDS rather than collapsing them into a single smoothed statement. Do not merge the Positioning and Voice H3s; they are sibling-distinct by design." Element 6's Per-Section Drafting Notes also preserves the distinction across two paragraphs (lines 158 for Positioning H3, 160 for Voice H3) with explicit IS-axis vs SOUNDS-axis framings. PASS.

**Drift grep against alternative section names** `rg -in "## Purpose\b|## Position\b|## Audience description|## Message\b|## Narrative\b|## Three words\b"`: zero hits. No paraphrased section names. PASS.

Schema parity against init File 4 is clean. No drift on any of the four parity dimensions.

### Priority 3 — Provenance-link walkability

**Walkability statement** `rg -in "foundation.+synthesis.+session|walkable|traceable"`: hits at lines 14, 16, 112, 142, 162, 174, 180, 184, 188 covering the citation chain explicitly. Line 142 is the load-bearing statement: "Citations are walkable: foundation → category synthesis → session artefacts. The Provenance section in the foundation names each synthesis file by path. Each category synthesis names the session artefacts it draws from in its Session citations section. A downstream framework reading the foundation can follow the citation chain from any foundation claim back through the synthesis to the session artefact that produced it." Walkability fully stated. PASS.

**No free-floating assertions rule** `rg -in "free-floating|every section.+citation|every claim.+(cite|source)|no assertion without"`: hit at line 144: "Free-floating assertions without provenance links are findings. Every substantive claim in the foundation section body — not just the Provenance section's citation list — should be traceable to its source synthesis." Rule explicitly stated. PASS.

**Provenance H2 in Element 1's schema description**: Element 1 line 118 lists Provenance as the eighth H2. Element 3 line 140 reinforces: "the Provenance H2 in the foundation document lists one citation per section plus integrative citations for cross-category sections such as Brand narrative." Element 6 line 164 names the citation schema verbatim ("Follow the schema from init File 4: one citation line per foundation section, using the `←` notation, naming the synthesis file by path"). PASS.

### Priority 4 — Downstream-consumability constraint

**Constraint statement** `rg -in "downstream|generic markdown|portable|framework-agnostic|consume.+foundation"`: hits at lines 14, 16, 112, 142, 162, 174, 180, 184, 188. Two key load-bearing statements:

- Line 16 (Philosophy and Lifecycle Role): "The output is a portable artefact. The foundation document is generic markdown, readable by any downstream framework without discovery-tooling assumptions. It does not embed references to the discovery infrastructure that produced it..."
- Line 188 (What This Route Does NOT Do): "Does not embed discovery-tooling assumptions in the foundation document. The foundation must be readable as generic markdown by downstream frameworks — design system, frontend, messaging architecture — that do not depend on discovery's own infrastructure. The provenance citations in the foundation name the category synthesis files by path; they do not name discovery-framework internals, route names, or question corpus machinery."

Constraint fully stated, including the anti-pattern (no internals, route names, or corpus machinery in the foundation). PASS.

**Anti-check for discovery-tooling embedding in Element 6**: read Per-Section Drafting Notes (lines 148–164) — the prose names category synthesis files by path (`syntheses/{category}.md` shape), references init File 4's `←` citation notation, names downstream framework targets generically (design system, frontend, messaging architecture). No directive to embed `.context/discovery/` paths or routing conventions inside the foundation document content. The reads of `.context/discovery/config/preferences.yaml` and `.context/discovery/subjects/{subject-id}/question-ledger.yaml` are runtime reads, not foundation content embedding. PASS.

### Priority 5 — Routes.md Status accuracy after disc-7-2

**Authored routes claimed correctly**: routes.md line 9 Status paragraph claims init, four category-session skills, two evolution routes (category-retrospective, review-questions), and Synthesis route (synthesise-foundation) as authored. Orchestrator (`discovery`) remains the only target-only route slated for Phase 8. Verified all eight authored SKILL.md files exist on disk; orchestrator's SKILL.md absent as expected. PASS.

**Trigger-phrase parity** verified between routes.md entries and SKILL.md frontmatter `description` fields for all eight authored routes. Manual compare:

- init: 6 phrases — match.
- discovery-identity: 13 phrases — match.
- discovery-positioning: 13 phrases — match.
- discovery-audience: 13 phrases — match.
- discovery-messaging: 13 phrases — match.
- category-retrospective: 9 phrases — match (expanded from 4 to 9 in disc-7-2's edit).
- review-questions: 9 phrases — match (expanded from 5 to 9 in disc-7-2's edit).
- synthesise-foundation: 5 phrases — match.

Discovery orchestrator entry at routes.md line 21 carries 5 trigger phrases for the unauthored route — orchestrator's SKILL.md does not yet exist; this is expected (Phase 8 will author it and may carry forward, modify, or replace these). Not a parity finding.

PASS — no trigger-phrase drift, full parity across the eight authored routes.

### Priority 6 — Three-vs-four-phase structure

**Three phases present** `rg -n "^### Phase "`: exactly three matches: `### Phase 1 — Load`, `### Phase 2 — Draft Proposal`, `### Phase 3 — Human Acceptance and Write`. No spurious fourth phase. No session-skill contamination. PASS.

**Phase gate sentences** `rg -ci "wait for user to explicitly approve"`: 4 hits. Three operational gate sentences (one per phase boundary at lines 86, 98, 108) plus one preamble narrative reference at line 78 that quotes the gating language from praxis `create-spec`. The Phase 2 → Phase 3 gate at line 98 precedes Phase 3's opening prose at line 100 (the gate-precedes-write structure is intact). The Phase 3 closing gate at line 108 marks the close-and-resume boundary after the foundation is written. PASS — the prompt expected at least 3, the count is exactly 3 operational + 1 preamble narrative reference, all in correct positions.

### Priority 7 — Insufficient-syntheses refusal branch correctness

**Both branches present and well-formed** `rg -n "Pre-init.+Insufficient-syntheses|Insufficient-syntheses Refusal|fewer than four|Branch B|four category syntheses"`:

- H2 heading at line 36: "Pre-init / Insufficient-syntheses Refusal" — the extension of the Phase 6 sibling's single-branch refusal to two named branches. PASS.
- Branch A label at line 40: "Branch A — `.context/discovery/` is missing or empty" with three structural elements: explanation (`.context/discovery/` tree does not exist on disk), recovery path (run init, run sessions, run retrospectives, re-invoke), no-write assertion ("No artefact was written"). PASS.
- Branch B label at line 57: "Branch B — tree exists but fewer than four category syntheses are present for the subject" with three structural elements: explanation (lists missing category synthesis files by path), recovery path (run a category session for each missing category, run /category-retrospective, re-invoke), no-write assertion ("No artefact was written"). PASS.

The refusal section's preamble at lines 36–38 establishes that two branches exist with structurally equivalent three-element messages. Both branches preserve the runtime-essential "no artefact was written" assertion. PASS.

### Priority 8 — Lesson alignment verification

**Prescribed lessons (disc-7-1)**: `acceptance-criteria` (4), `three-layered-portability-discipline` (3).
**Prescribed lessons (disc-7-2)**: empty.

- **acceptance-criteria** (disc-7-1): the generator's `acceptance-reasoning-spec.md` enumerated eleven contract elements; the generator-result-1.md's Acceptance Reasoning section addressed each with file-path + line-number + verbatim-quote evidence rather than blanket presence claims. The evaluator's Phase A two-pass audit confirmed substantive (Pass 1) and the independent re-read (Pass 2) verified each claim against on-disk state. No discrepancies. Strongly applied. PASS.

- **three-layered-portability-discipline** (disc-7-1): three layers applied. Layer 1 (prompt directive) — exclusion list named explicitly in the task prompt. Layer 2 (static context) — Element 1's foundation schema authored from `predecessor-output.md`'s verbatim quote of init File 4, not from memory. Layer 3 (evaluator grep) — `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make ps|docker|site/web/app"` against the deliverable returned zero hits at evaluator time and again at this review's independent verification. PASS.

- **cross-source-schema-parity** (implicit, weight 4 after Phase 6 promotion): not in disc-7-1's prescribed list, but the discipline is applied at authoring time. The canonical-source pin at line 120 is clean (path + File 4 marker + drift-is-a-finding tail), the eight foundation H2 names appear verbatim in Element 1, the two H3 names under "The three words" are preserved with the IS-vs-SOUNDS contrast intact, and the drift grep against alternative section names returns zero hits. This is the third clean canonical-source axis (after Phase 6's File 2/3 retrospective axis and File 6/7/8 review-questions axis). The discipline holds across a third distinct schema axis (init File 4). See Lesson Recommendations below for promotion candidate to weight 5.

- **disc-7-2 empty lessons array**: appropriate for a mechanical routes.md edit with no design latitude. The portability discipline still applied as standard practice (called out in the task-creation handoff as standard practice even without the lesson prescribed); evaluator's Phase Po grep returned zero hits. No alignment finding.

### Standard dimensions

- **Security**: markdown authoring only, low-risk. PASS.
- **Type safety**: N/A.
- **Logic correctness**: SKILL.md runtime-behaviour prose is internally consistent. Phase 2's update-mode diff logic (line 94) aligns with Element 2's three rules — section-by-section diff (Rule 1), preserve human-edited prose unless synthesis content has moved (Rule 2), Phase 3 conflict-pause prose at line 104 reinforces Rule 3 from Element 2 at lines 132–137. No contradiction between Element 2's discipline statement and Phase 3's runtime prose. PASS.
- **Pattern consistency**: checked via Priorities 2, 6, 9.
- **Performance**: N/A.
- **Test coverage**: N/A (markdown SKILL.md).
- **Portability**: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make ps|docker|site/web/app"` against synthesise-foundation/SKILL.md and routes.md → zero hits. PASS.
- **Assumption Validation Log (spec A6)**: Phase 7 is the first authoring-time reality test of A6. The Element 2 three-rule discipline is documented in strong form, the conflict-pause language is in place, and the discipline mirrors review-spec's pattern. Authoring-time evidence is positive but the spec.md row A6 is unchanged. See Code Findings M1.

### Priority 9 — Eight-H2 element shape (Phase 6 carry-forward)

**H2 count** `rg -c "^## "`: exactly 8 hits. PASS. No ninth standalone H2 (the Phase 6 disc-6-1 iteration-1 trap with `## History-Field Mandate` was avoided). Element-level mandates (regeneration preservation, provenance discipline) are placed inside their respective H3 subsections under "The Three-Element Contract" rather than as their own H2.

**H2 names match Phase 6 sibling shape with three documented substitutions**:

| Sibling H2 (category-retrospective) | synthesise-foundation H2 |
|--------------------------------------|---------------------------|
| Philosophy and Lifecycle Role | Philosophy and Lifecycle Role (verbatim) |
| Context Loading on Startup | Context Loading on Startup (verbatim) |
| Pre-init Refusal | **Pre-init / Insufficient-syntheses Refusal** (substituted — extended for two branches) |
| Phase-Gated Retrospective Flow | **Phase-Gated Synthesis Flow** (substituted) |
| The Three-Element Contract | The Three-Element Contract (verbatim) |
| Per-Category Facilitator Notes | **Per-Section Drafting Notes** (substituted) |
| Boundaries | Boundaries (verbatim) |
| What This Route Does NOT Do | What This Route Does NOT Do (verbatim) |

Three substitutions applied; five H2s match verbatim. All three substitutions are documented in the task-creation handoff and the prompt as deliberate. PASS.

---

## Lesson Recommendations

### Candidate: promote `cross-source-schema-parity` from weight 4 → weight 5

Phase 6 review promoted the lesson from 3 → 4 based on five clean replications across three phases and two distinct schema-read/mutation patterns. Phase 7 adds a third distinct canonical-source axis: init File 4 (the brand-foundation template), distinct from Phase 6's File 2/3 axis (retrospective session/synthesis templates) and File 6/7/8 axis (review-questions index/detail/framework-detail templates).

**Phase 7 evidence:**

- The canonical-source pin at line 120 is clean and contains all three required components (path + File 4 marker + drift-is-a-finding tail).
- The eight foundation H2 names appear verbatim in Element 1 at line 118 in exact order.
- The two H3 names under "The three words" (Positioning, Voice) are preserved with the IS-vs-SOUNDS contrast intact in both Element 1 (line 118) and Element 6's Per-Section Drafting Notes (lines 158, 160).
- The drift grep against alternative section names (`## Purpose\b|## Position\b|## Audience description|## Message\b|## Narrative\b|## Three words\b`) returns zero hits.
- The pin sentence form ("This schema mirrors X; any drift is a finding") matches the Phase 6 form exactly.

This is the sixth clean replication across four phases, three distinct canonical-source axes, and three distinct authoring patterns (sibling-replication, schema-read, schema-mutation, schema-mirror). The discipline is no longer just established (weight 3) or core (weight 4) — it is operating at the level of a fundamental authoring discipline that survives every cross-source axis it has been tested against without erosion.

**Recommendation**: promote to weight 5 (fundamental). The three-layered defence (prompt directive + static-context verbatim quote + evaluator confirmatory grep) is the stable pattern. Future skill-authoring tasks should treat the discipline as default-on rather than opt-in.

(Conservative alternative: hold at weight 4 and revisit after Phase 8's orchestrator authoring, which will introduce a fourth canonical-source axis if the orchestrator references the foundation schema in its surface-options dialogue. Either decision is defensible; weight 5 is supported by the evidence but not strictly required.)

### Observation: empty `lessons_applied` for disc-7-2 is appropriate

session-025's `lessons_applied: []` matches the task's empty `lessons` prescription. Mechanical routes.md edits with no design latitude do not carry lesson signal. The portability discipline was applied as standard practice (called out in the task-creation handoff) even though not prescribed; evaluator's Phase Po grep returned zero hits. No alignment finding.

---

## Template Catalogue Recommendations

### Synthesis-skill pattern — second instance starting to recur

Phase 7's synthesise-foundation is the third departure from the parent `generator/session-skill.md` template after Phase 6's two departures (retrospective and review-questions). Each departure produced a distinct shape:

1. **Retrospective-skill shape** (disc-6-1): three-phase, three-element, accumulated-state read with corpus mutation.
2. **Corpus-work skill shape** (disc-6-2): one-operation-per-invocation, four-phase-per-operation, shared-corpus scope.
3. **Synthesis-skill shape** (disc-7-1): three-phase, three-element, accumulated-state read of multiple upstream artefacts → propose with diff-against-existing-or-fresh → human-acceptance gate → preservation-aware write.

The synthesis-skill shape is structurally distinct from the two Phase 6 shapes:

- The retrospective-skill shape mutates the source corpus; the synthesis-skill shape does not (the four category syntheses are immutable inputs).
- The corpus-work skill shape is per-operation; the synthesis-skill shape is per-subject (one invocation produces one foundation document).
- The synthesis-skill shape has a regeneration-preservation discipline (three rules governing update mode) that is not present in the other two shapes.

**Phase 6 review recommendation**: flag both Phase 6 shapes but do not template (single instance each).

**Phase 7 review recommendation**: same — flag the synthesis-skill shape but do not template yet. The synthesis-skill shape is single-instance in Phase 7. The framework's Phase 8 orchestrator is unlikely to use it. Future framework work that adds a cross-spec foundation-aggregation route or a downstream framework-bridging route would reassess.

If the framework grows to have multiple synthesis-style routes, a `generator/synthesis-skill.md` template entry would absorb the regeneration-preservation discipline + diff-against-existing-or-fresh proposal + preservation-aware write structure. The cost of authoring it now (single instance) outweighs the maintenance value; the cost of authoring it later (when a second instance appears) is one additional read of the synthesise-foundation SKILL.md to confirm the pattern.

### Process observation: pre-aggregated static-context verbatim quotes worked well

The disc-7-1 process-reflection-generator.md notes that the `predecessor-output.md` static context file's verbatim quote of init File 4 saved at least two additional Read calls and eliminated re-derivation risk. This pattern (pre-aggregating canonical quotes into a static context file rather than requiring the generator to locate and quote them at runtime) is the load-bearing component of the three-layered defence. Worth recording as a default for future first-of-kind cross-source skills.

The disc-7-2 process-reflection-generator.md notes a minor `ls` ANSI color-code friction (existence-check output had visual noise). Low-priority cosmetic improvement to the existence-check command shape; not a finding.

The disc-7-1 process-reflection-evaluator.md notes a redundant `cd` prefix discipline that did not catch any errors; the prompt could note the prefix is a safety discipline for agents that may drift working directory but omit it if cwd is guaranteed. This is a cosmetic prompt evolution, not a finding.

---

## Process observations

### Phase 6 → Phase 7 carry-forward holds

The Phase 6 disc-6-1 iteration-1 trap (ninth standalone H2 for `## History-Field Mandate`) was successfully avoided in Phase 7. The eight-H2 contract is preserved at exactly 8 H2 sections; element-level mandates (regeneration preservation, provenance discipline) are placed inside their H3 subsections. The prompt's explicit naming of the drift trap and the evaluator's Phase S H2 count check formed the two-layer defence.

### Predecessor-aggregation pattern paying compound returns

Phase 4 introduced the `predecessor-output.md` static-context-with-verbatim-quotes pattern as a fix for the cross-source schema parity finding. Phases 5, 6, and 7 have now applied it across six distinct skill-authoring tasks with zero schema-drift findings. The pattern is not yet a lesson but is implicit in the `cross-source-schema-parity` lesson's three-layered defence. The compound returns (one fix in Phase 4 prevents schema drift across six subsequent tasks) suggest the lesson should be promoted (see Lesson Recommendations).

### Spec.md A6 hygiene gap (carry-forward of Phase 6's A2 gap)

Phase 6 review surfaced that A2 row in spec.md was not updated despite Phase 6 producing positive evidence; the review recommended deferral to disc-7-review or a separate hygiene pass. Phase 7 produces positive A6 evidence and the spec.md row remains Pending — the same pattern. Neither row was updated in the disc-7-review prep. Recommend a single hygiene pass before Phase 8 begins to update both A2 and A6 rows with the available evidence. This is M1.

### disc-7-1 first-iteration pass; disc-7-2 first-iteration pass

Both Phase 7 tasks passed first iteration with zero findings. The compact-lessons-as-pattern-source plus Phase 6 sibling-as-reference plus init File 4 canonical-pin appears right-calibrated for a first-of-kind synthesis skill. The static context files (predecessor-output.md quoting init File 4 and praxis gate convention verbatim, acceptance-reasoning-spec.md enumerating the eleven contract elements) removed the forced re-reads that would otherwise have happened mid-authoring.

### Reviews directory convention re-established

Phase 6 review (the previous review) noted that phase-5-review.md was absent from `reviews/` and re-established the phase-N-review.md convention. This Phase 7 review continues the convention, sitting at `reviews/phase-7-review.md`.

---

## Recommendation

**APPROVE.**

All priority checks pass. The regeneration-preservation discipline is documented in strong, non-weakened form across all three rules with the conflict-pause language correctly placed and the anti-patterns named explicitly. Cross-source schema parity against init File 4 is clean — eight H2 names verbatim, two H3 names with the IS-vs-SOUNDS contrast preserved, canonical-source pin sentence complete, no drift to alternative section names. Provenance walkability is fully stated with the citation chain (foundation → category synthesis → session artefacts) named explicitly and the no-free-floating-assertions rule in place. Downstream-consumability is stated in the Philosophy section and reinforced in the What This Route Does NOT Do section with the anti-pattern (no discovery internals or routing conventions in foundation content) made explicit.

The eight-H2 contract holds at exactly 8 H2 sections with no ninth standalone H2 trap from Phase 6. The three-vs-four-phase structure holds with no session-skill contamination. The Pre-init / Insufficient-syntheses refusal carries both branches with the three structural message elements per branch.

routes.md update (disc-7-2) accurately reflects on-disk state with full trigger-phrase parity across all eight authored routes. The orchestrator's absence is preserved as expected for Phase 8.

Phase 7 hands off cleanly to Phase 8 (orchestrator + end-to-end validation).

**Recommendations:**

1. **Address M1 (spec.md A6 hygiene)** before Phase 8 begins, ideally in a single hygiene pass that also updates A2 (carried forward from Phase 6 review). Update A6 status to "Refined" with a short observation citing Phase 7 authoring evidence.
2. **Promote `cross-source-schema-parity` from weight 4 → weight 5** (fundamental). Six clean replications across four phases, three distinct canonical-source axes, three distinct authoring patterns. Conservative alternative: hold at weight 4 and revisit after Phase 8 orchestrator authoring.
3. **Continue flagging but not templating the synthesis-skill shape** until a second instance appears. The shape is structurally distinct from the two Phase 6 shapes; if a future framework adds a cross-spec foundation-aggregation route or a downstream framework-bridging route, reassess.

No remediation required. Phase 7 is ready to close.
