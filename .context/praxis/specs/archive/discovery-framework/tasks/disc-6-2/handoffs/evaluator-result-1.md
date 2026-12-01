# Evaluator Result: review-questions SKILL.md

## Verdict

**pass**

---

## Phase S — Structural Verification

### S1 — File exists

`.frameworks/discovery/routes/review-questions/SKILL.md` confirmed present.

### S2 — H2 headings

Exactly eight H2 headings present in canonical order:

1. `## Philosophy and Lifecycle Role` (line 12)
2. `## Context Loading on Startup` (line 22)
3. `## Pre-init Refusal` (line 37)
4. `## The Three Operations` (line 56)
5. `## The Three-Element Contract` (line 286)
6. `## Per-Operation Facilitator Notes` (line 343)
7. `## Boundaries` (line 351)
8. `## What This Route Does NOT Do` (line 374)

All eight present, all in correct order. Pass.

### S3 — H3 headings

Three operation H3s:

- `### Operation 1 — Add new question` (line 60)
- `### Operation 2 — Update existing question` (line 139)
- `### Operation 3 — Retire or merge question(s)` (line 211)

Three element H3s:

- `### Element 1 — Operation Scoping` (line 290)
- `### Element 2 — Human-Approval Gate Per Operation` (line 309)
- `### Element 3 — Mutation Schemas and History Mandate` (line 317)

Three-and-three confirmed. Pass.

### S4 — Git status

Git status shows only expected untracked files (generator-result-1.md, process-reflection-generator.md, and the SKILL.md itself under `.frameworks/discovery/routes/review-questions/`) plus a modification to the handoffs index.yaml (bookkeeping). No unexpected files. Pass.

---

## Phase P — Pattern-Parity

### P1 — Approval gate count

Result: `rg -ci "wait for user to explicitly approve" SKILL.md` → **14 hits**

This exceeds the minimum of 9 and the full-form count of 12. The excess comes from the gate sentence appearing both in the per-operation Phase 3 → Phase 4 transition AND in Phase 4's own close block (the generator used shared-form gates which repeat the same language). 12 unique structural gates (four per operation × three operations), with 2 additional appearances in Phase 4 close blocks being restatements of the same gate. All gates use the canonical praxis "Wait for user to explicitly approve moving forward" language. Pass.

### P2 — Frontmatter shape parity

Six frontmatter fields confirmed:

- `name: review-questions` — present
- `description:` — opens with deliberate corpus work framing; includes trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work" — review-questions-specific cluster, not generic
- `argument-hint: <operation> <framework-id> [question-id]` — framework-id marked required (angle brackets), question-id optional (square brackets); consistent with Phase 1 being where the merge operation's surviving-question id is collected
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

All six fields present with correct values. Pass.

### P3 — Heading convention parity

H2 for top-level sections, H3 for operation and element subsections. Prose-over-lists convention holds throughout — Phase descriptions are paragraphs, not bullet-heavy lists. "The Three Operations" H2 intentionally replaces the session-skill template's "Phase-Gated Session Flow" — the departure is appropriate for operation-scoped work and is consistent with the generator's stated design rationale. Pass.

---

## Phase Po — Portability Grep

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/review-questions/
```

Result: **zero hits**. Pass.

---

## Phase Q — Qualitative Review

### Internal coherence

The SKILL.md is internally coherent. Cross-references are consistent: the Pre-init Refusal section is referenced correctly from Context Loading on Startup ("route immediately to the Pre-init Refusal section below"). The three-element contract is named at the head of its H2 and each element is independently self-contained. No half-edits or leftover placeholders detected. The Boundaries section correctly scopes the route as "one operation per invocation" with no subject — the defining boundaries are stated with precision.

### Trigger-phrase discrimination

The description field trigger phrases are review-questions-specific: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work". These are distinct from generic discovery-skill triggers and are correctly scoped to this route's deliberate-manual operation semantics.

### Cross-source schema parity

**Questions-index key names (File 6):**

All eleven keys present in backtick form:

`coverage_lenses`, `file`, `framework_category`, `framework_id`, `lens`, `questions`, `status`, `summary`, `total_questions`, `weight`, `weight_scale`

All keys use the correct snake_case form matching init's File 6 YAML schema. No hyphen-vs-underscore drift. Pass.

**Status enum values:**

`retired`, `merged-into`, `status: active`, and `status: draft` all appear. The status enum `active | draft | retired | merged-into` is spelled out verbatim in Element 3 at line 323. Pass.

**Question-detail section names (File 7):**

`## Purpose`, `## Expectation`, `## Deployment hints`, and `## History` all present. Section names match init's File 7 verbatim. Pass.

**Framework-detail section names (File 8):**

`## Coverage map` and `## Facilitator notes` both present (lines 171, 189, 325). Pass.

**Canonical-source pin in Element 3:**

Pin sentence present at line 341: *"These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding."* Additional reference at line 372 (Boundaries): *"Every mutation records a history-field entry following the shapes documented in init's File 7 (question-detail) History section."* Pass.

### Three-operation contract check

**Three H3 subsections** under "The Three Operations": confirmed (lines 60, 139, 211).

**Four-phase structure per operation**: confirmed via phase references. All three operations explicitly name Phase 1, Phase 2, Phase 3, and Phase 4 with their own bold headings and gate sentences at each phase boundary. Phase structure references across all three operations confirmed at lines 64, 77, 79, 87, 89, 126, 143, 156, 158, 173, 175, 200, 215, 229, 231, 241, 243, 276.

**One-operation-per-invocation discipline**: present at multiple locations — line 18 (Philosophy), line 292 (Element 1), line 357 (Boundaries), line 386 (What This Route Does NOT Do). The statement is explicit and repeated across the structural anchor points. Pass.

### Human-approval gate per operation

**Per-operation gate placement verified**:

- Operation 1: Phase 1 → Phase 2 gate at line 77; Phase 2 → Phase 3 gate at line 87; Phase 3 → Phase 4 gate at line 124; Phase 4 close gate at line 135
- Operation 2: Phase 1 → Phase 2 gate at line 156; Phase 2 → Phase 3 gate at line 173; Phase 3 → Phase 4 gate at line 198; Phase 4 close gate at line 207
- Operation 3: Phase 1 → Phase 2 gate at line 229; Phase 2 → Phase 3 gate at line 241; Phase 3 → Phase 4 gate at line 274; Phase 4 close gate at line 282

All twelve gates present. Phase 2 → Phase 3 (the load-bearing gate) is present in all three operations. No operation's Phase 3 is reachable without passing through a gate sentence. Pass.

**Phase 3 opening prose**: Each operation's Phase 3 opens by applying the mutation from Phase 2's agreed proposal ("Apply the mutation:"; "Apply the edit to the detail file...as agreed in Phase 2"). No autonomous mutation without prior gate reference. Pass.

**Element 2 load-bearing language**: present at line 313 ("The load-bearing gate is the Phase 2 → Phase 3 gate in every operation") and at line 315 (anti-pattern named). The word "load-bearing" also appears at line 16 and line 288. Pass.

### Shared-vs-subject write-scope discipline

**No subject-id in argument-hint**: `argument-hint: <operation> <framework-id> [question-id]` — no subject-id present. Pass.

**`.context/discovery/subjects/` excluded**: present at line 359 (Boundaries: "Nothing is read from `.context/discovery/subjects/` at startup; the argument shape does not include a subject-id. Writes under `.context/discovery/subjects/` are explicitly out of scope."), line 370 ("`.context/discovery/subjects/` is entirely out of scope — no read, no write"), and line 384 ("Does not write to any subject path under `.context/discovery/subjects/`"). Pass.

**Two write-paths only**: explicitly enumerated at lines 367–368:

1. `.context/discovery/questions/{framework-id}/`
2. `.context/discovery/frameworks/{framework-id}.md`

Both paths present in the Boundaries write-scope paragraph. Pass.

**Anti-check for subject-path writes in write-scope context**: The Boundaries write-scope paragraph (lines 365–370) names only the two above paths as write targets. The `subjects/` references in that paragraph are all exclusionary ("entirely out of scope — no read, no write"). No subject-path write target present. Pass.

### History-field mandate

Mandate appears at:

1. **Element 3 (line 339)**: "No mutation without a history entry. Mutations without an audit trail break future retrospective review and break this route's own audit chain."
2. **Boundaries (line 372)**: "Every mutation records a history-field entry following the shapes documented in init's File 7 (question-detail) History section. ISO 8601 timestamp, change type, reason, context. No mutation without a history entry."

Two distinct locations confirmed. Pass.

### Provenance marker

`rg -in "deliberate corpus work|via review-questions"` → 14 hits.

Provenance marker present in the description field, in all seven mutation-type Phase 3 history entries, in the Element 3 history-entry table (all seven rows), and in Element 3's prose definition of the marker: "The 'deliberate corpus work by user via review-questions' substring is the route's provenance marker — it distinguishes review-questions mutations from category-retrospective mutations (which carry 'retrospective session for subject {subject-id}, category {category}' instead)..." Pass.

### Per-operation facilitator notes

Three distinct paragraphs confirmed under `## Per-Operation Facilitator Notes` (lines 345–349):

- **Add**: distinctive rhythm — "the dialogue in Phase 2 is mostly about whether the proposed question text survives a read-aloud." Explains read-aloud rationale and how articulation surfaces assumptions. Specific to the add operation's concerns.
- **Update**: distinctive rhythm — "the dialogue in Phase 2 is mostly about distinguishing clarification from drift." Defines clarification vs drift, names the add + retire pattern as the correct response to detected drift. Specific to the update operation's decision-making challenge.
- **Retire/merge**: distinctive rhythm — "the dialogue in Phase 2 is mostly about preserving history and understanding why preservation matters." Names the retirement-as-deletion anti-pattern and explains why history is preserved. Specific to the retire/merge operation's semantics.

Swapping operation names between paragraphs would break each paragraph's coherence — each is operation-specific in content and rhythm. Pass.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The generator's `handoffs/generator-result-1.md` Acceptance Reasoning section provides specific, enumerable claims across all required domains:

- **Phase gates per operation**: all twelve gates cited with verbatim sentences per operation. Claims are grep-verifiable. Substantive.
- **Three-element contract**: each element cited with H3 heading reference and field-level claims. Element 3 cites the full key list against init File 6, section names against init Files 7/8, the canonical-source pin sentence verbatim, and all seven history-entry shapes. Substantive.
- **Three operations as distinct flows**: each H3 heading cited with four-phase structure named. Substantive.
- **Boundaries**: all eight required statements enumerated (main-thread, per-operation gates, one-op-per-invocation, no-subject scope, does-not-run-init, does-not-read-sessions, two-path-write-scope, history-field mandate). Substantive.
- **Pre-init refusal**: three required elements cited with verbatim quotes from the refusal block. Substantive.
- **Per-operation facilitator notes**: each paragraph's distinctive rhythm cited. Not boilerplate.
- **Cross-source schema parity**: canonical-source pin sentence quoted; key names listed against init Files 6/7/8. Substantive.
- **Write-scope narrowness**: two write paths quoted, no-subject-scope language quoted verbatim from Boundaries. Substantive.
- **History-field mandate**: four locations cited (Phase 3 per operation, Element 3, Boundaries, and the provenance marker in Element 3). Substantive.
- **Portability grep**: confirmed zero hits. Substantive.

No boilerplate detected. Each claim is specific, verifiable, and anchored to file-level evidence. Pass 1 passes.

### Pass 2 — Independent verification

Independent re-verification of all parity greps, shared-vs-subject-scope greps, and history-mandate greps confirms all generator handoff claims hold:

- Phase gate count: 14 hits (minimum 9 required) — confirmed
- Frontmatter six-field shape: confirmed
- H2/H3 structure: confirmed exactly
- Portability: zero hits confirmed
- Questions-index keys (File 6): all eleven keys present in snake_case — confirmed
- Status enum `active | draft | retired | merged-into`: confirmed
- Question-detail section names (File 7): all four present — confirmed
- Framework-detail section names (File 8): `Coverage map` and `Facilitator notes` confirmed
- Canonical-source pin: present at line 341 — confirmed
- Argument-hint: no subject-id — confirmed
- subjects/ exclusion: present at lines 359, 370, 384 — confirmed
- Two write-paths in Boundaries: confirmed
- subjects/ not in write-target context: confirmed
- History mandate: present at Element 3 (line 339) and Boundaries (line 372) — confirmed
- Provenance marker: 14 hits — confirmed
- One-operation-per-invocation: confirmed at multiple structural anchor points
- Per-operation facilitator notes: three distinct, operation-specific paragraphs — confirmed

All handoff claims independently verified. Pass 2 passes.

---

## Findings Summary

No findings. All structural, parity, portability, qualitative, and two-pass acceptance checks passed.

---

## Iteration

1
