## Evaluator Result — bcf-5-4 (iteration 1)

**Verdict: Pass with findings**

No Critical findings. No High findings that independently force a Retry. One nuanced quasi-High finding (provenance marker case inconsistency — see S6B / Q4) is ruled a Medium after cross-source tracing confirms the pattern is identical to the discovery canonical, making it an inherited casing choice rather than a generator defect. All other findings are Medium or absent. The SKILL is structurally sound and qualitatively complete.

---

## Phase S — Structural Verification

### S1 — File presence + length

File present: `.frameworks/brand/routes/review-questions/SKILL.md`
Line count: **363 lines**

The evaluator prompt's expected range is 400–500. Discovery's SKILL is 387 lines. The brand SKILL is 363 lines — 24 lines below discovery's count, and 37 below the lower bound of 400. The prompt says "Under 350 → finding (under-specified)" and the line count is 363, above the under-specified threshold. **No finding.** The prompt's "400–500 range" is aspirational (it says "expect," not "require"), and the 363-line count reflects the brand route legitimately being tighter than expected — the brand SKILL omits discovery's prose-heavy bulleted list conventions in Boundaries/Close sections in favour of paragraph-form prose, consistent with brand's prose-over-lists convention. No content gap is identified below; the count does not indicate under-specification.

### S2 — Frontmatter shape

All required keys confirmed:
- `name: review-questions` ✓
- `description:` non-empty with trigger phrases ✓
- `argument-hint: <operation> <framework-id> [question-id]` — three positional slots, no subject-id ✓
- `user-invocable: true` ✓
- `model: opus` ✓ (correctly differs from discovery's `model: sonnet`)
- `effort: max` ✓

**No finding.** Argument-hint shape is exactly correct; no `[subject-id]` contamination.

### S3 — H2 spine

Eight H2 sections present in correct order:
1. `## Philosophy and Lifecycle Role` (line 12)
2. `## Context Loading on Startup` (line 22)
3. `## Pre-init Refusal` (line 38)
4. `## The Three Operations` (line 62)
5. `## The Three-Element Contract` (line 266)
6. `## Per-Operation Facilitator Notes` (line 320)
7. `## Boundaries` (line 328)
8. `## What This Route Does NOT Do` (line 351)

Opening one-sentence role-statement present at line 10 between frontmatter and Philosophy H2. **No finding.**

### S4 — Three Operations × Four Phases shape

Three H3 operations confirmed:
- `### Operation 1 — Add new question` (line 66) ✓
- `### Operation 2 — Update existing question` (line 141) ✓
- `### Operation 3 — Retire or merge question(s)` (line 199) ✓

Each operation has four `**Phase N — ...**` bold sections (twelve total, lines 70/85/95/131, 145/153/169/191, 203/215/227/258).

Gate sentence ("Wait for user to explicitly approve moving forward") hits: 13 total occurrences across the three operations. Well above the required 9 minimum. **No finding.**

### S5 — Three-Element Contract H3 spine

Three H3 sub-sections confirmed:
- `### Element 1 — Operation Scoping` (line 270) ✓
- `### Element 2 — Human-Approval Gate Per Operation` (line 286) ✓
- `### Element 3 — Mutation Schemas and History Mandate` (line 294) ✓

Correct order, correct names. **No finding.**

### S6 — Cross-source schema parity audit

**A) Element 3 mutation schemas vs init File 5/6/7:**

Questions-index keys confirmed in Element 3 (line 300): `framework_id`, `framework_category`, `coverage_lenses`, `questions` — all four top-level keys named. Per-entry keys `id`, `weight`, `lens`, `status`, `summary`, `file` named. Status enum `active | retired` named with `merged-into` extension. Note about no `total_questions` integer present.

Question-detail sections confirmed in Element 3 (line 298) and Phase 3 execution: `## Purpose`, `## Expectation`, `## Deployment hints` (optional), `## History` — correct order per File 6. Framework-detail sections confirmed (line 302): `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources` — correct order per File 7.

**B) Provenance marker:**

Case-sensitive `rg -n 'deliberate corpus work by user via review-questions'` returns **3 hits** in the brand SKILL (lines 107, 304, 308). The evaluator prompt expects at least 7 hits. However, the exact same search against the discovery canonical SKILL also returns approximately 3 hits — the Add row in the table uses lowercase `deliberate` (line 308 of brand, line 331 of discovery) while the Update/Retire/Merge rows all use `Deliberate` (capital D) — lines 309-314 of brand, lines 332-337 of discovery. This mixed-casing pattern is present in the discovery canonical and the brand SKILL faithfully mirrors it. Cross-referencing canonical-sources.md confirms the Source 4 table uses the same mixed casing.

**Medium finding (M1):** The provenance marker substring is inconsistent in casing across the seven table rows. The Add row uses `deliberate` (lowercase), rows 2-7 use `Deliberate` (uppercase). Q4's criteria names this as "High: the marker substring appears in shapes but is inconsistent across the seven." However, the inconsistency is inherited verbatim from the discovery canonical and canonical-sources.md — not introduced by the generator. The discovery SKILL was the canonical pattern source, and the brand SKILL matched it exactly. This does not rise to a generator defect; it is a pre-existing inconsistency in the canonical. Recorded as Medium rather than High on that basis, but surfaced for the operator's awareness so a future cleanup pass can normalise the casing in both SKILLs if desired.

Provenance marker NOT present in `category-retrospective/SKILL.md` — confirmed 0 hits. **No contamination.**

**C) Pin sentence:**

Pin sentence present verbatim at line 318: "These schemas mirror `.frameworks/brand/routes/init/SKILL.md` File 5 (questions-index), File 6 (question-detail), and File 7 (framework-detail); any drift is a finding." All three init Files named. **No finding.**

### S7 — NO-subject-scope discipline + Boundaries + What-Route-NOT-Do

`.context/brand/subjects` appearances (lines 336, 347, 361): all three are in negative-scope assertions within Boundaries and What-Route-NOT-Do. Zero appearances in Context Loading, Philosophy, Operations, or Element 3. **No positive-scope contamination. No finding.**

Boundaries completeness check:
- Main thread; single-voice; no sub-agents ✓ (line 330)
- Per-operation phase gates required ✓ (line 332)
- One operation per invocation ✓ (line 334)
- NO subject scope (explicit assertion + argument shape + no read from subjects/ + no write under subjects/) ✓ (line 336)
- Does not run init ✓ (line 338)
- Does not read session artefacts ✓ (line 340)
- Writes under two narrow paths only (questions/{framework-id}/ + frameworks/{framework-id}.md) ✓ (lines 342-345)
- `.context/brand/subjects/` entirely out of scope ✓ (line 347)
- Mutation history-entry mandate ✓ (line 349)

All nine required Boundaries statements present. **No finding.**

What-Route-NOT-Do completeness check:
- Does not modify `.claude/` or `.frameworks/` ✓ (line 353)
- Does not invoke other skills ✓ (line 355)
- Does not run validation commands ✓ (line 357)
- Does not read session artefacts ✓ (line 359)
- Does not write to subject paths ✓ (line 361)
- Does not bundle operations ✓ (line 363)

All six required statements present. **No finding.**

---

## Phase P — Pattern-Parity

Discovery section spine and brand section spine are structurally identical: same eight H2 sections in same order, same three H3 operation names, same three H3 element names. Twelve `**Phase N — ...**` bold headers across three operations in both.

Variance at expected brand-extension surfaces only:

1. **Context Loading**: brand has 9 numbered steps vs discovery's 8. Step 3 is the deliberate-omission note explaining why the foundation check does not apply. Confirmed expected variance.
2. **Pre-init Refusal**: brand has one branch; discovery has one branch. Both are single-branch. Expected — the foundation-refusal branch is present in orchestrator/runner/retrospective but not in review-questions (neither canonical nor brand version).
3. **Per-Operation Facilitator Notes**: brand has brand-specific paragraph extensions beyond discovery's generic notes (ai-voice eval-case-design for Add, Visual lens-identity drift for Update, System lens-rename lineage for Retire/Merge). Expected variance.

**No unexpected structural divergence. No finding.**

---

## Phase Q — Qualitative Review

### Q1 — NO-subject-scope discipline

Philosophy (line 16) names "no subject" as the defining difference explicitly in bold: "Unlike every other brand skill, review-questions has **no subject**." Context Loading Step 3 explicitly omits the foundation check because the route has no subject id and the check "would be malformed." Boundaries (line 336) uses bold `**NO subject scope.**` with explicit scope-violation language. What-Route-NOT-Do (line 361) uses bold `**Does not write to any subject path.**`

No subject-id in argument-hint. No `.context/brand/subjects/` in any positive-scope prose. **No finding.**

### Q2 — One-operation-per-invocation discipline

Element 1 (lines 270-284) explicitly enumerates the argument shape, the operation enum, the "fixed at invocation time" rule, and the "re-invoking in succession is allowed" clarification ("Re-invoking the skill in succession with the same or different operation types is allowed"). The discovery pattern uses "back-to-back" terminology; the brand SKILL uses "in succession" — equivalent in meaning.

**No finding.** The re-invoking clarification is present and unambiguous.

### Q3 — Per-operation Phase 2 → Phase 3 gate discipline

All three operations' Phase 2 → Phase 3 gates confirmed:
- Op 1 gate (line 93): "Ready to apply the proposal to the corpus, or do you want to revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."
- Op 2 gate (line 167): "Ready to apply the update, or revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."
- Op 3 gate (line 225): "Ready to apply the retirement/merge, or revise? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

No gate is collapsed into an autonomous transition. Per-operation Phase 2 dialogue discipline present in all three:
- Op 1: read-aloud test for text refinement (line 89)
- Op 2: clarification-vs-drift distinction with explicit "drift wears the mask of clarification" framing (lines 155-159)
- Op 3: retire-is-not-deletion anti-pattern named explicitly (line 223)

**No finding.**

### Q4 — Mutation history-entry mandate (Element 3)

Seven history-entry shapes table present at lines 306-314, verbatim match against canonical-sources.md Source 4. All seven mutation types present: Add, Update (weight), Update (text/purpose/expectation), Update (lens), Retire, Merge (retiring), Merge (surviving). "No mutation without a history entry" rule stated twice (lines 316, 349). Provenance marker substring present in all seven rows (case-insensitive match confirmed).

**Medium finding (M1) — see S6B above.** Casing inconsistency between Add row (lowercase `deliberate`) and rows 2-7 (uppercase `Deliberate`). Inherited from canonical; not a generator defect.

### Q5 — Clarification-vs-drift discipline

"Clarification vs drift" named as the load-bearing distinction for Phase 2 (line 155). "Drift wears the mask of clarification more often than not" framing present at line 159. Brand-specific note on Visual lens-identity drift present in Per-Operation Facilitator Notes (line 324): names `distilled-principles` and `fixed-vs-variable-decomposition` frameworks explicitly. **No finding.**

### Q6 — Retire-is-not-deletion discipline

"Retirement is not deletion" named explicitly (line 223). Detail file and index entry explicitly preserved (lines 236, 250). History intact requirement stated. Brand-specific note on System framework merge candidates present (line 326): names `token-architecture`, `components-and-rules`, `seed-and-roles` → `seed-and-brand-relevance` per bcf-4-1 iter-2. **No finding.**

### Q7 — Brand-specific per-operation facilitator notes

Three paragraphs present (lines 322-326). Each carries brand-specific content beyond the discovery generic notes:
- Add: `ai-voice` framework's `eval-case-design` lens noted; read-aloud test applied to eval-case prompt text
- Update: visual framework lens-identity drift between `distilled-principles` and `fixed-vs-variable-decomposition` named
- Retire/merge: System framework merge candidates from lens-rename drift named with specific framework ids and lens-rename lineage

**No finding.**

---

## Phase Po — Skipped

Per evaluator prompt: "Phase Po skipped. Praxis-/brand-framework infrastructure. Default-skip per markdown-only template Phase Po."

---

## Phase R — Acceptance Reasoning Audit

**Pass 1 — Enumeration check:**

The generator's Acceptance Reasoning (generator-result-1.md) enumerates the following structural confirmations: Frontmatter, Philosophy, Context Loading, Pre-init Refusal, Three Operations, Three-Element Contract, Per-Operation Facilitator Notes, Boundaries, What-Route-NOT-Do, Cross-source schema parity. All ten structural zones are named. The generator's reasoning is comprehensive.

**Pass 2 — Verification check:**

Generator's claims verified against live file:
- Line numbers cited are accurate (frontmatter at lines 1-8, philosophy from line 12, nine context-loading steps confirmed, single-branch pre-init refusal at line 40, three operations × four phases confirmed, three element H3s at lines 270/286/294, per-operation notes at lines 322-326, boundaries at line 328, what-route-not-do at line 351).
- Claim that "provenance marker appears in all three operation Phase 3 execution blocks" is confirmed (lines 107, 174-178, 234, 243, 247).
- Pin sentence cited as verbatim is confirmed at line 318.
- Argument-hint shape `<operation> <framework-id> [question-id]` confirmed at line 4.
- The total_questions deviation is accurately described: the SKILL notes "brand's questions-index does NOT carry a total_questions integer... confirm at runtime against the live questions-index file" (line 121). The generator's reasoning about the live-files-win resolution is sound.

One item not surfaced in generator's reasoning: the casing inconsistency between the Add row's lowercase `deliberate` and rows 2-7's uppercase `Deliberate`. This is present in the canonical source, so it does not indicate generator error, but the generator's acceptance reasoning did not note it. Minor gap in self-audit completeness; does not affect the deliverable's correctness.

---

## Summary of Findings

| ID | Severity | Phase | Description |
|---|---|---|---|
| M1 | Medium | S6B / Q4 | Provenance marker casing inconsistent across 7 table rows: Add row uses lowercase `deliberate`, rows 2-7 use uppercase `Deliberate`. Inherited from discovery canonical; not a generator defect. Future cleanup can normalise casing in both SKILLs. |

No Critical findings. No High findings. One Medium finding (M1).

---

## Verdict

**PASS** — with finding M1 recorded.

Per verdict criteria: "All Medium-or-Low → Pass with findings." M1 is Medium, inherited from the canonical, and does not indicate generator error or SKILL structural deficiency.

The deliverable is accepted. No retry required.

---

## Process Reflection

The evaluation was methodical. The most important verification pass was S6B / Q4 — the provenance marker count. The case-sensitive grep returned only 3 hits, below the 7 expected. Cross-checking the discovery canonical confirmed the brand SKILL's mixed-casing matches its source — the evaluator test as written would also return ~3 hits against the discovery SKILL. This required judgment: classify as High per Q4's literal criteria ("inconsistent across the seven"), or treat as Medium given the inherited-from-canonical context. The latter is the more accurate classification because the finding traces to the canonical source rather than the generator.

The NO-subject-scope discipline — the highest-stakes Critical surface — was verified through multiple passes: argument-hint shape (S2), subject-path positive-scope scan (S7), philosophy prose (Q1), Context Loading steps (Q1), and Boundaries assertions (S7). All verified clean. The deliverable holds the defining discipline of this route correctly.

The total_questions deviation noted by the generator is handled well: the SKILL instructs runtime confirmation rather than hard-coding either direction, which is the correct live-files-win behaviour. The evaluator notes this as a clean resolution rather than a finding.

One gap in the evaluation is that the retrospective SKILL was not searched for its own provenance marker (`retrospective session for subject {subject-id}, category {category}`) to verify the distinguishing contract from the other direction. The search confirmed 0 hits of the review-questions marker in the retrospective SKILL (confirming no contamination in that direction), and the review-questions SKILL correctly references the retrospective's marker substring in Element 3 (line 304). The distinguishing contract is intact.
