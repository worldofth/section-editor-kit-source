# Phase 6 Review — discovery-framework

**Phase**: 6 (Category retrospective and review-questions routes)
**Tasks reviewed**: disc-6-1 (category-retrospective), disc-6-2 (review-questions)
**Review type**: initial review (no prior phase-6-review.md)
**Verdict**: **APPROVE**

---

## Context loaded

- Task index: disc-6-1 (passed, 1 deviation recorded — iteration-1 structural failure, iteration-2 fix clean), disc-6-2 (passed, no deviations), disc-6-review (pending — this review).
- Progress sessions: session-021 (disc-6-1, type deviation), session-022 (disc-6-2, type standard).
- Handoff artefacts: both tasks' task-creation-result, generator-result, evaluator-result, and documentation-result files read in full. disc-6-1 went two iterations (iter 1 failed S2, iter 2 passed clean); disc-6-2 passed first iteration with zero findings.
- Git range: `852090d2..1fbf095e` (two commits — one per authoring task; ~2,496 lines added).
- Lessons: `cross-source-schema-parity` (weight 3), `cross-category-schema-parity-via-predecessor-read` (weight 2), `acceptance-criteria` (weight 4), `two-pass-acceptance-audit` (weight 2), `conversational-vs-autonomous` (weight 1), `three-layered-portability-discipline` (weight 3).
- Canonical siblings: `.frameworks/discovery/routes/discovery-identity/SKILL.md` (Element 4 read-schema source); init SKILL.md Files 2, 3, 6, 7, 8 (schema-read + schema-mutation anchors).
- No previous phase-6 review present; this is an initial review. Note: phase-5-review.md is also absent, but session-020 records the Phase 5 review as passed — the review-fix artefacts live inside the task folder rather than the reviews/ directory. Establishing the reviews/phase-N-review.md convention for Phase 6 onward.

---

## Code Findings

### Critical

None.

### High

None.

### Medium

None.

### Low

**L1 — phase-5-review.md absent from reviews/ directory (precedent gap, not a phase-6 defect)**

`.context/praxis/specs/discovery-framework/reviews/` contains phase-1-review.md through phase-4-review.md, but no phase-5-review.md. session-020 records Phase 5 review as passed, so the review work happened; the artefact just was not deposited under reviews/. This is a pre-existing documentation-path inconsistency, not a Phase 6 defect. Flagged LOW so it surfaces for future cleanup; no action required before Phase 7 begins. Phase 6's review (this file) re-establishes the convention.

---

## Priority verification log

### Priority 1 — Cross-source schema parity

#### disc-6-1 (category-retrospective)

- **Element 4 appendix-key parity**: `diff /tmp/disc-6-review-keys-identity.txt /tmp/disc-6-review-keys-retrospective.txt` → no diff. Both files reference the same five hyphenated keys: `lenses-touched`, `questions-deployed`, `re-entry-markers`, `session-retrospective-notes`, `skipped-frameworks`. PASS.
- **Divergent-key underscore grep**: `rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched"` → zero hits in retrospective SKILL.md. PASS.
- **Synthesis-shape parity (Tensions held / Cross-session patterns / Session citations)**: retrospective SKILL.md has 9 hits across the three phrases; init SKILL.md has 3 hits. Both files carry all three section names. PASS.
- **Canonical-source pin Element 1 (line 150)**: *"The appendix shapes read here mirror `discovery-identity`'s Element 4 (the canonical source for category-session artefact format) and init's File 2 session template; any drift is a finding."* Five hyphenated keys listed verbatim. PASS.
- **Canonical-source pin Element 3 (line 208)**: *"This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding."* PASS.

#### disc-6-2 (review-questions)

- **Questions-index key names (snake_case, File 6)**: all eleven keys present — `coverage_lenses`, `file`, `framework_category`, `framework_id`, `lens`, `questions`, `status`, `summary`, `total_questions`, `weight`, `weight_scale`. No hyphenated forms of these index keys. PASS.
- **Anti-check for hyphenated index-key drift** (`total-questions|weight-scale|framework-id|framework-category|coverage-lenses`): hits only for `framework-id` in path templates and argument-hint (`{framework-id}`, `<framework-id>`) — these are the correct hyphenated directory/template-variable form; NOT drift from snake_case YAML keys. No hyphenated drift of index-key names into schema descriptions. PASS.
- **Status enum `retired | merged-into`**: 11 hits across both values. PASS.
- **Question-detail section names (File 7)**: `## Purpose`, `## Expectation`, `## History`, `## Deployment hints` all present. PASS.
- **Framework-detail section names (File 8)**: `Coverage map`, `Facilitator notes` present. PASS.
- **Canonical-source pin Element 3 (line 341)**: *"These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding."* Additional reference at line 372 (Boundaries) pins File 7's History section. PASS.

**Schema parity: clean across both skills.** No drift between retrospective's Element 4 reads and the canonical session-skill schema; no drift between review-questions's mutation-target descriptions and init's Files 6/7/8.

### Priority 2 — Human-approval gate placement

#### disc-6-1 retrospective gate

- Gate count: `rg -ci "wait for user to explicitly approve"` → 5 (required minimum: 3). PASS.
- Phase 2 → Phase 3 gate at line 92 precedes Phase 3's prose (line 94 H3, line 96 opener). Phase 3 opens *"Apply the approved mutations in this order, one mutation at a time..."* — no autonomous-mutation language. PASS.
- Element 2 (line 154) documents the gate as *"the route's load-bearing semantic, not an implementation detail."* PASS.

#### disc-6-2 review-questions gate

- Gate count: `rg -ci "wait for user to explicitly approve"` → 14 (required minimum: 9). PASS.
- All twelve structural gates placed per operation: Operation 1 at lines 77, 87, 124, 135; Operation 2 at lines 156, 173, 198, 207; Operation 3 at lines 229, 241, 274, 282. Every operation's Phase 3 is preceded by its Phase 2 → Phase 3 gate. Each Phase 3 opens with "Apply the mutation" / "Apply the edit to the detail file...as agreed in Phase 2" — no autonomous-mutation language. PASS.
- Element 2 (line 313): *"The load-bearing gate is the Phase 2 → Phase 3 gate in every operation. Autonomous corpus mutation based on the user's preliminary proposal — without the Phase 2 dialogue and the Phase 2 → Phase 3 explicit approval — would allow a single misspeak to poison the shared corpus."* Load-bearing framing present. PASS.

### Priority 3 — Write-scope discipline

#### disc-6-1 retrospective (three paths)

- Three write paths enumerated at lines 236–238 of Boundaries:
  1. `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`
  2. `.context/discovery/questions/{framework-id}/`
  3. `.context/discovery/frameworks/{framework-id}.md`
  PASS.
- Session-artefact immutability: `rg -in "session artefacts.+(immutable|read-only)|does not (mutate|edit).+session"` returns 2 hits (lines 240, 254). PASS.
- One-subject-one-category scope (line 228): *"Scope is **one subject and one category per invocation**..."* PASS.

#### disc-6-2 review-questions (two paths, NO subject)

- Argument-hint (line 4): `argument-hint: <operation> <framework-id> [question-id]` — no subject-id. PASS.
- Two write paths enumerated at Boundaries (lines 367–368): `.context/discovery/questions/{framework-id}/` and `.context/discovery/frameworks/{framework-id}.md`. PASS.
- `subjects/` exclusion: multiple hits (lines 359, 370, 384). Line 359 calls out *"Nothing is read from `.context/discovery/subjects/` at startup; the argument shape does not include a subject-id. Writes under `.context/discovery/subjects/` are explicitly out of scope. Confusion between shared-corpus scope and per-subject scope would be a serious bug..."* PASS.
- Anti-check (subjects/ not in write-scope context): Boundaries write-scope paragraph (365–370) lists only two paths as write targets; all subjects/ references in that paragraph are exclusionary. PASS.

### Priority 4 — Tension-holding discipline (retrospective)

- Positive grep `rg -in "hold.+not resolve|holding tensions|tensions.+(explicit|held)|leave.+open"`: 9 hits across frontmatter description (line 3), Phase 2 (line 79), Element 3 opening (line 199), Tensions-held section (line 200), anti-resolution prose block (line 200), canonical pin (line 208). PASS.
- Anti-grep `rg -in "resolves tensions|reconcile.+framework|decide which framework|resolve.+difference"`: single hit at line 67 — *"...two session artefacts or two frameworks produced answers that do not fully reconcile..."* This is a FALSE POSITIVE (identifying tension-candidates, not resolving tensions). The regex matches "reconcile, whether within a framework" in the same clause. The iteration-2 evaluator noted this identically. No genuine resolution-oriented prose present. PASS.

### Priority 5 — History-field mandate and provenance markers

#### disc-6-1 retrospective

- Mandate grep: 20 hits for history.+(field|entry|mandate)/every mutation.+record/records a history across Element 2, Phase 3, Boundaries, "What This Route Does NOT Do". Far exceeds the 2-hit minimum. PASS.
- Retrospective provenance marker `retrospective session for subject|Retrospective session`: 7 hits including history-entry example shapes in Element 2 (lines 158–192). PASS.

#### disc-6-2 review-questions

- Mandate grep: 20 hits across Element 3, Boundaries, Phase 3 prose of each operation, history-entry table. PASS.
- Provenance marker `deliberate corpus work|via review-questions`: 18 hits. Provenance appears in the description field, in every Phase 3 history-entry example, in Element 3's marker-definition prose, and in the mutation-type history table. PASS.

### Priority 6 — Three-phase vs three-operation structural distinction

#### disc-6-1 retrospective

- H2 structure (line 57): `## Phase-Gated Retrospective Flow` with three Phase H3s (Phase 1 — Analysis, Phase 2 — Dialogic Review, Phase 3 — Execution). Not four. PASS.
- H2 structure (line 118): `## The Three-Element Contract` with three Element H3s (Signal Aggregation, Human-Approval Gate, Category Synthesis Format). Not four. PASS.
- Anti-check for session-skill contamination: no spurious "Framework filter" phase, no Re-entry Detection element, no Skip-with-Reason element, no Coverage-Map Tracking element. PASS.

#### disc-6-2 review-questions

- H2 structure (line 56): `## The Three Operations` with three Operation H3s (Add new question, Update existing question, Retire or merge question(s)). PASS.
- Each operation documents its own four phases internally (Phase 1 Load-and-propose, Phase 2 Dialogue/Refine, Phase 3 Execute, Phase 4 Close) with its own gates at lines 77/87/124/135, 156/173/198/207, 229/241/274/282. PASS.
- Anti-check for session-skill contamination: not a single flow with operations as parallel paths. Three distinct H3 operations each carrying its own four-phase cycle; one-operation-per-invocation discipline documented at lines 18, 292, 357, 386. PASS.

### Priority 7 — Lesson alignment verification

Prescribed lessons across phase 6 tasks: `acceptance-criteria` (4), `two-pass-acceptance-audit` (2), `conversational-vs-autonomous` (1).

- **acceptance-criteria**: Both tasks' Acceptance Reasoning sections enumerate contracts against specific line citations and verbatim prose rather than asserting blanket presence. Self-reported in handoffs, code-evidence verified by this review's independent greps. Strongly applied.
- **two-pass-acceptance-audit**: disc-6-1's iteration-1 Acceptance Reasoning failed to self-flag the ninth H2 — evaluator's pass 2 caught it. Iteration 2's handoff explicitly addresses F-2 (line-number imprecision) and F-3 (Deviations-None claim correction). disc-6-2's handoff substantiveness confirmed by evaluator at first iteration. Applied with real signal (the iteration-1 gap is exactly what two-pass is designed to catch).
- **conversational-vs-autonomous**: Prescribed; applies to the human-approval gate discipline inside both skills' runtime. Applied at authoring time in the gate placement + load-bearing language. Code evidence: gate-before-Phase-3 across both skills, with explicit "load-bearing" framing.
- **cross-source-schema-parity** (weight 3, not in disc-6-1's prescribed list but documented as implicitly applied by the generator handoff): retrospective's Element 1 + Element 3 canonical pins, review-questions's Element 3 + Boundaries pins, zero drift across parity greps. This is the third clean application in a row (Phase 4 fix → Phase 5 hold across three siblings → Phase 6 hold across two new shapes).

**Lesson recommendation**: see Lesson Recommendations section below for weight-promotion candidate.

### Priority 8 — routes.md Status paragraph alignment

`.frameworks/discovery/routes.md` line 9 (Status paragraph) still lists `category-retrospective, review-questions` under "the remaining four routes... are target-only; their SKILL.md files do not yet exist on disk". The file-system state now has both SKILL.md files on disk, but the spec's plan defers routes.md updates to Phase 7's disc-7-2. Per the prompt's Priority 8 guidance, this stale Status paragraph is **accurate documentation of the update deferral, not a finding**. The routes.md description entries at lines 35 (category-retrospective) and 37 (review-questions) already exist as target-only descriptions — these were authored in disc-1-1 and are unchanged.

No routes.md edit in the Phase 6 commit range (`git diff 852090d2..1fbf095e -- .frameworks/discovery/routes.md` returns empty). Consistent with the plan. No finding.

### Standard dimensions

- **Security**: markdown authoring only, low-risk. PASS.
- **Type safety**: N/A.
- **Logic correctness**: SKILL.md runtime-behaviour prose is internally consistent. Spot-checked review-questions's per-operation Phase 3 opening prose — all three operations open Phase 3 with "Apply the mutation"/"Apply the edit as agreed in Phase 2", never autonomous. Retrospective's Phase 3 opens with "Apply the approved mutations in this order". Validation-on-write sub-sections (retrospective lines 106–114, review-questions lines 117–120) are cleanly specified. PASS.
- **Pattern consistency**: checked via Priorities 1 and 6. PASS.
- **Performance**: N/A.
- **Test coverage**: N/A (markdown SKILL.md).
- **Portability**: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"` against both skills → zero hits. PASS.
- **Assumption Validation Log (spec A2)**: the retrospective's signal-aggregation consumed the Element 4 appendix schema without needing additional fields — per-question usage profile, tension-candidate list, and coverage-gap list all derive from existing appendix keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`). No schema-tightening deviation reported in either task's handoffs. A2 ("Prose + structured appendix session format works for retrospectives") now has preliminary authoring-time evidence. The assumption row in spec.md remains "Pending" with no observation recorded — this is a minor spec-hygiene gap, flagged in Process observations below, but not a code finding.

---

## Lesson Recommendations

### Candidate: promote `cross-source-schema-parity` from weight 3 → weight 4

Phase 4 authored the canonical session skill (discovery-identity) and surfaced the parity discipline. Phase 5 applied it across three siblings (discovery-positioning, discovery-audience, discovery-messaging) with zero drift across four parity greps each. Phase 6 applied it across two new structural shapes (retrospective schema-read + review-questions schema-mutation) — distinct shapes, different canonical sources (session-skill Element 4 + init File 2/3 for retrospective; init Files 6/7/8 for review-questions), clean pin sentences in both, zero drift in every parity grep.

Five clean replications across three phases, three distinct schema sources, and two distinct read/write patterns. The discipline has stabilised. Recommending promotion to weight 4 (high weight; close to core disciplines). The three-layered defence (prompt directive + static-context verbatim quotes + evaluator confirmatory grep) is the stable pattern.

### Observation: strengthen prescriptive H2 lists for structure-sensitive tasks

disc-6-1's iteration-1 failure was a calibration error: the generator treated `retrospective-design.md`'s section headers as structural hints for SKILL.md H2s and added a ninth H2 (`## History-Field Mandate`). The iteration-2 fix (fold content into Element 2) was clean. The process-reflection-generator.md suggestion is already documented: future generator prompts that prescribe an exact H2 count should state the canonical H2 list verbatim, not just the count. This is a template-catalogue enhancement, not a new lesson — the observation is useful input for future `generator/skill-implementation.md` template evolution.

---

## Template Catalogue Recommendations

Phase 6's two skills departed from `generator/session-skill.md` in different ways. Observations:

### Retrospective-style skill pattern (three-phase, three-element, accumulated-state read)

disc-6-1's category-retrospective is the first instance of this shape in the discovery framework. The spec's Phase 7 does not plan further retrospective-style skills. **Not yet a recurring pattern.** Recommendation: **flag but do not create** a `generator/retrospective-skill.md` template at this time. If disc-7-1 or future work produces a cross-category or foundation-level retrospective, reassess. The process-reflection-generator.md note (line 20) makes the same recommendation.

### Corpus-work skill pattern (one-operation-per-invocation, four-phase-per-operation, shared-corpus scope)

disc-6-2's review-questions is the first instance. No further corpus-work skills planned in the current phase graph. **Not yet recurring.** Same recommendation: flag the shape, do not template.

Both patterns are plausible first-class entries if the framework grows. Recording here so the observation surfaces in future retrospective tasks.

---

## Process observations

### Pattern-source reading overhead (disc-6-1)

The disc-6-1 process-reflection-generator.md reports reading five sources in full before drafting (session-skill template, pause, compact-lessons, create-spec, discovery-identity), totalling ~1,026 lines. The predecessor-output.md static context absorbed much of the schema signal, but the praxis-pattern-source composition was still full-read. This is the expected cost for a first-of-kind retrospective skill; the cost would drop for a hypothetical second retrospective (cross-category, foundation). Matches the session-skill template's own evolution: Phase 4 read full sources, Phases 5-1/5-2/5-3 could skip them once the canonical sibling absorbed them.

### disc-6-1 iteration-1 structural failure

A genuine deviation caught by the evaluator's Phase S2 (structural H2 count). Iteration 2 fixed it cleanly via three Edit operations. The deviation pattern (`validation_failure`, caught-by-evaluator, fixed-by-iteration) is valuable as evaluator-signal evidence. Recorded in tasks/index.yaml and session-021. No remediation required.

### disc-6-2 clean first-iteration pass

Both generator and evaluator completed first iteration with zero findings. The compact-lessons-as-primary-pattern-source choice plus category-retrospective-as-sibling-reference appears right-calibrated for this skill. The static context files (predecessor-output.md quoting init schemas verbatim, operation-design.md concentrating the three-operation decomposition) removed the forced re-reads that would otherwise have happened mid-authoring.

### Spec Assumption A2 not updated in spec.md

The Assumption Validation Log row A2 ("Prose + structured appendix session format works for retrospectives") remains Pending in spec.md after Phase 6 produced the first retrospective-style skill that consumes the appendix schema. Handoff evidence is positive (no schema-tightening deviation), but no spec-hygiene update records the preliminary evidence. This is a minor documentation gap — an Observation rather than a code finding. Phase 7's disc-7-review (or this review's closing note) can update the row to record the evidence.

### Reviews directory convention

As noted in L1, phase-5-review.md is absent from reviews/. This review re-establishes the phase-N-review.md convention at reviews/. Phase 7+ reviews should continue the pattern.

---

## Recommendation

**APPROVE.**

All priority checks pass. Cross-source schema parity is clean on both schema-read (retrospective) and schema-mutation (review-questions) sides. Human-approval gates are in place and load-bearing in both skills, with Phase 3 prose respecting the gated-approval handoff. Write-scope discipline is clean — retrospective's three paths including subject-scoped synthesis, review-questions's two shared-corpus paths with subject-path writes explicitly excluded. Tension-holding discipline is applied in retrospective's Element 3 with the "hold, not resolve" language firmly anchored and no resolution-oriented contamination. History-field mandate with distinct provenance markers is documented in both skills. Three-phase / three-operation structures are clean with no session-skill contamination. Portability discipline holds.

The disc-6-1 iteration-1 structural deviation was caught by the evaluator and resolved in iteration 2; the final state is clean. disc-6-2 passed first iteration with zero findings. Phase 6 hands off cleanly to Phase 7 (synthesise-foundation, which will read the category syntheses the retrospective produces).

Recommendations:

1. Promote `cross-source-schema-parity` from weight 3 → weight 4 based on five clean replications across three phases and two distinct schema-read/mutation patterns.
2. Minor hygiene: update spec.md's Assumption Validation Log row A2 to record the preliminary Phase 6 evidence (no schema-tightening deviation on retrospective authoring). Can be deferred to disc-7-review or a separate hygiene pass.
3. Re-establish reviews/phase-N-review.md convention going forward (this file serves as the Phase 6 anchor; Phase 5 remains a precedent gap).

No remediation required. Phase 6 is ready to close.
