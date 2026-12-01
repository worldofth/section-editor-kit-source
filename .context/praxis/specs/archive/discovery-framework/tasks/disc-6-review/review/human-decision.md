# Human Decision: Phase 6 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 6 review's primary risk dimensions are **cross-source schema parity** across two skills (each reading or mutating schemas defined in other files — Element 4 of the four category-session skills plus init Files 2/3 for the retrospective; init Files 6/7/8 for review-questions) and **shared-vs-subject write-scope discipline** (the retrospective writes under a per-subject path plus shared corpus paths; review-questions writes to shared-corpus paths only and has no subject argument). The Phase 4 → Phase 5 cross-source-schema-parity precedent (HIGH severity) applies directly here; drift in either skill would corrupt Phase 7's synthesise-foundation route downstream.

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
- Cross-source schema parity holds for both skills against their canonical sources
- Shared-vs-subject write-scope discipline is honoured (review-questions has no subject argument; no `subjects/` write target)
- Human-approval gate placement is correct across both skills
- Tension-holding discipline is honoured in retrospective's Element 3
- Neither skill is structurally contaminated by session-skill patterns or by each other

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- Any cross-source schema parity violation exists (HIGH per Phase 4 precedent; applies to either skill's alignment against its canonical source)
- Shared-vs-subject write-scope leak in review-questions (HIGH — subject-isolation risk)
- Human-approval gate omission or misplacement in either skill (HIGH — autonomous mutation risk)
- Tension-holding discipline missing or resolution-oriented prose present in retrospective's Element 3 (MEDIUM-HIGH — spec-authority requirement)
- Structural contamination: retrospective with four-phase/four-element shape, or review-questions with single-flow-multiple-paths shape (MEDIUM for retrospective; HIGH for review-questions because it breaks one-operation-per-invocation)
- Generic facilitator notes that could apply to any category/operation (MEDIUM)
- Missing history-field mandate or missing provenance markers (MEDIUM — audit chain breaks)
- Portability grep hits (HIGH — Phase precedent)

Note: "Fix all" means every severity level. Do not skip lows as cosmetic.

**BLOCK** — Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.

Use when:
- A skill is structurally broken (missing sections, malformed frontmatter, unreadable markdown)
- Cross-source schema drift would make runtime mutations incompatible with init-scaffolded files
- Shared-vs-subject confusion in review-questions would corrupt corpus semantics at runtime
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

### Phase 6-specific lesson signal

`cross-source-schema-parity` is currently at weight 3 (promoted in Phase 5 review based on zero drift across three sibling replications). Phase 6 is the first phase where the lesson is applied across **non-sibling-replication** tasks — the retrospective and review-questions each pin against different canonical sources (Element 4 + File 2/3 for retrospective; Files 6/7/8 for review-questions). If Phase 6 lands clean parity across both skills without re-derivation from spec.md Data Models, this is the evidence for **weight 4 promotion** (cross-source parity discipline generalises beyond the sibling-replication case). The review should explicitly flag this recommendation if the evidence supports it.

Other likely Phase 6 lesson signal:
- `conversational-vs-autonomous` applied in both skills (human-approval gates as load-bearing) — stays at weight 4.
- `cross-category-schema-parity-via-predecessor-read` may apply if disc-6-2 runtime-read disc-6-1's category-retrospective SKILL.md — stays at weight 2.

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

### Phase 6-specific template signal

Phase 6 authored two first-of-kind skills in the discovery framework. Both departed from `generator/session-skill.md`'s phase-gated-session shape:

- The retrospective is three-phase-three-element (shorter than the four-four session-skill shape).
- review-questions is three-operation-four-phase-per-operation (a nested shape the session-skill template does not anticipate).

If either shape recurs (a cross-category retrospective, a foundation retrospective, a corpus-work skill for some future framework element), documenting the pattern in `composition-diagram.md` saves re-derivation. Possible catalogue additions:

- `generator/retrospective-skill.md` — analysis → dialogic review → execution shape, human-approval gate, accumulated-state read, corpus mutation with history mandate.
- `generator/corpus-work-skill.md` — one operation per invocation, four phases per operation, shared-corpus scope (no subject).

Single-instance templates are often premature — flag as observations rather than recommendations unless the review surfaces a second instance or a clear forward use case.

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
