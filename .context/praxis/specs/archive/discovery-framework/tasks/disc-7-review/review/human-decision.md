# Human Decision: Phase 7 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 7 review's primary risk dimensions are **regeneration-preservation discipline correctness** (the synthesise-foundation route's three rules — propose changes-only, preserve human-edited prose, pause on conflict — must not be paraphrased to weaker forms), **cross-source schema parity** against init File 4 of 9 (the canonical brand-foundation schema), **provenance-link walkability** (foundation → category synthesis → session artefact), **downstream-consumability** (foundation document is generic markdown), and **routes.md Status accuracy** after disc-7-2's update. The Phase 6 cross-source-schema-parity precedent (now weight 4) applies directly here; drift in synthesise-foundation's Element 1 against init File 4 would corrupt downstream framework consumers' expectations.

Read the review report's Code Findings section closely before deciding.

---

## Decision 1: Code Findings

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed later
- Regeneration-preservation discipline holds with all three rules stated explicitly and no anti-pattern prose
- Cross-source schema parity holds for synthesise-foundation against init File 4 (eight foundation H2 names + nested H3 under "The three words" preserved)
- Provenance-link walkability is stated and the no-free-floating-assertions rule is present
- Downstream-consumability constraint is stated
- Insufficient-syntheses refusal Branch B is present alongside Branch A
- Routes.md Status paragraph correctly marks only the discovery orchestrator as target-only and trigger-phrase parity holds across the seven authored routes

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- Any of the three regeneration-preservation rules is paraphrased to a weaker form (HIGH — spec-authority requirement for assumption A6)
- Anti-pattern prose appears in synthesise-foundation suggesting heuristic reconciliation, automatic merging, or silent overwrite (HIGH)
- Cross-source schema parity violation against init File 4 — section name drift, missing H3 under "The three words", IS-vs-SOUNDS collapse (HIGH per Phase 4 precedent)
- Insufficient-syntheses refusal Branch B is missing (HIGH — runtime behaviour failure mode)
- Three-vs-four-phase contamination in synthesise-foundation (MEDIUM — session-skill contamination)
- Eight-H2 contract drift (a ninth standalone H2 like "Regeneration Preservation Mandate" or "Conflict Resolution") (MEDIUM — Phase 6 iteration-1 precedent)
- Provenance walkability statement absent (MEDIUM — audit chain incomplete)
- Downstream-consumability constraint statement absent (MEDIUM — constraint unstated)
- Routes.md trigger-phrase parity drift between routes.md and any SKILL.md frontmatter (LOW unless contradictory; MEDIUM if the drift would mislead the routing protocol)
- Portability grep hits in either disc-7-1 or disc-7-2 deliverable (HIGH — Phase precedent)

Note: "Fix all" means every severity level. Do not skip lows as cosmetic.

**BLOCK** — Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.

Use when:
- The synthesise-foundation SKILL.md is structurally broken (missing sections, malformed frontmatter, unreadable markdown)
- Regeneration-preservation discipline contradicts itself between Element 2 and Phase 3 prose (one says preserve, the other says overwrite)
- Cross-source schema drift against init File 4 would make foundation documents the runtime produces incompatible with downstream-consumer expectations
- routes.md update breaks the routing protocol (e.g., links to non-existent SKILL.md files; orchestrator entry mistakenly removed)
- Multiple HIGH findings indicate the authoring discipline failed at pattern level

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums")
- `BLOCK` — with brief explanation

---

## Decision 2: Lessons

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Phase 7-specific lesson signal

`cross-source-schema-parity` is currently at weight 4 (promoted in Phase 6 review based on clean parity across two non-sibling-replication skills, each pinning multiple distinct canonical sources). Phase 7 is the next opportunity to validate the discipline against a third distinct canonical-source axis (init File 4 — distinct from Phase 6's File 2/3 retrospective axis and File 6/7/8 review-questions axis). If Phase 7 lands clean parity (Element 1's pin sentence holds AND the schema-parity greps return clean), the lesson is operating at weight 4 as expected. The review may flag a **weight 5 promotion** recommendation if the evidence supports it — three independent canonical-source axes successfully aligned across three phases, with the discipline holding across diverse skill shapes (sibling-replication, retrospective, corpus-work, synthesis). The bar for weight 5 is high; weight 4 holding cleanly is the more likely outcome and itself a positive signal.

Other likely Phase 7 lesson signal:
- `acceptance-criteria` applied in disc-7-1 (Acceptance Reasoning section enumerated against eleven contract elements) — stays at weight 4.
- `three-layered-portability-discipline` applied in disc-7-1 (prompt directive + static context verbatim quote of init File 4 + evaluator confirmatory grep) — stays at weight 3 unless three-axis evidence (File 2/3, File 6/7/8, File 4) supports weight 4 promotion. Phase 7 is the third independent application across the discovery-framework spec; the discipline is demonstrably reliable. Weight 4 promotion may be appropriate; flag the recommendation if the review supports it.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

### Phase 7-specific template signal

Phase 7 authored a third departure from `generator/session-skill.md`'s phase-gated-session shape (after Phase 6's two departures for retrospective and review-questions). The synthesis shape is:

- Three phases (Load → Draft Proposal → Human Acceptance and Write).
- Three elements (Foundation Schema, Regeneration Preservation, Provenance Discipline).
- Read-accumulated-upstream-artefacts → propose-with-or-without-diff → human-acceptance gate → preservation-aware write.

If future framework phases add convergent-artefact routes that do not fit the session-skill, retrospective, or corpus-work shapes (e.g., a downstream framework-bridging route, a cross-spec foundation-aggregation route), documenting this synthesis pattern in `composition-diagram.md` may save re-derivation. Possible catalogue addition:

- `generator/synthesis-skill.md` — load-accumulated-state read of upstream artefacts → propose with diff-against-existing-or-fresh → human-acceptance gate → preservation-aware write. Three phases, three elements, regeneration-preservation discipline.

This is one instance and may be premature. Flag as observation rather than prescriptive recommendation unless the review surfaces a clear forward use case.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category.
