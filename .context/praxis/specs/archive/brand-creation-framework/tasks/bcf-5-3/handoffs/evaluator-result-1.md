# Evaluator Result — bcf-5-3

## Verdict

**Pass (no findings)**

---

## Phase S — Structural Verification

### S1 — File presence + length

File present at `.frameworks/brand/routes/category-retrospective/SKILL.md`. Length: **282 lines**. Within the 250–450 expected range (prompt upper bound 600). Discovery reference is 276 lines; the 6-line delta is structurally coherent with the brand extensions. No finding.

### S2 — Frontmatter

Fields verified at lines 1–8:

- `name: category-retrospective` — line 2. Correct.
- `description:` — line 3. Populated with route purpose and trigger phrases for all three brand categories (verbal, visual, system) plus "run category retrospective", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}". Correct.
- `argument-hint: <subject-id> <category>` — line 4. Correct.
- `user-invocable: true` — line 5. Correct.
- `model: opus` — line 6. Correct.
- `effort: max` — line 7. Correct.

No missing, mistyped, or extra fields. No finding.

### S3 — H2 spine

Eight H2 sections found in order:

1. `## Philosophy and Lifecycle Role` — line 12
2. `## Context Loading on Startup` — line 22
3. `## Pre-init Refusal` — line 38
4. `## Phase-Gated Retrospective Flow` — line 85
5. `## The Four-Element Contract` — line 133
6. `## Per-Category Facilitator Notes` — line 238
7. `## Boundaries` — line 248
8. `## What This Route Does NOT Do` — line 268

Opening one-sentence role statement present at line 10: "You are facilitating a category-retrospective across a subject's session artefacts in one brand category." — correctly placed between frontmatter and Philosophy H2. No finding.

### S4 — Three-phase shape + verbatim phase gates

Three H3 phase sub-sections:

- `### Phase 1 — Analysis` — line 89
- `### Phase 2 — Dialogic Review` — line 103
- `### Phase 3 — Execution` — line 119

"Wait for user to explicitly approve" appears four times: lines 87 (framing prose), 101 (Phase 1 gate), 117 (Phase 2 → Phase 3 gate), 131 (Phase 3 closing gate). Exceeds the required three occurrences.

Phase 2 → Phase 3 gate at line 117 is explicitly load-bearing: line 87 states "Do not collapse any gate into an autonomous transition"; line 88 names the Phase 2 → Phase 3 gate as "the human-approval-before-corpus-mutation discipline's anchor". Element 2 (line 159) restates: "This is the route's load-bearing semantic, not an implementation detail." Human-approval-before-mutation discipline is clearly named. No finding.

### S5 — Four-Element Contract H3 spine

Four H3 sub-sections found:

- `### Element 1 — Signal Aggregation` — line 137
- `### Element 2 — Human-Approval Gate` — line 157
- `### Element 3 — Category Synthesis Format` — line 205
- `### Element 4 — Commit Discipline` — line 223

No finding.

### S6 — Cross-source schema parity audit

**A) Element 1 ↔ bcf-1-3 File 2 + bcf-5-2 Element 3 (six YAML appendix keys)**

All six hyphenated keys confirmed at line 155: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Exact match with the live Source 1 YAML block.

Underscore-variant grep returned zero hits. No finding.

**B) Element 3 ↔ bcf-1-3 File 3 (five synthesis sections)**

All five section names confirmed at lines 211–215 and lines 127, 282:

1. `## Tensions held` — line 211
2. `## Cross-framework patterns` — lines 95, 109, 212
3. `## Weight-promotion candidates` — line 213
4. `## Emerging questions` — line 214
5. `## Session citations` — line 215

Live init SKILL.md File 3 of 8 confirms the same five H2 sections (lines 418, 428, 436, 442, 447). The critical drift risk (discovery's `## Cross-session patterns` vs brand's `## Cross-framework patterns`) is correctly handled — brand uses `## Cross-framework patterns` throughout, matching File 3. No finding.

**C) Element 2 ↔ bcf-1-3 File 5 / 6 / 7 (mutation schemas)**

Questions-index entry keys (`id, weight, lens, status, summary, file`) named at context-loading step 6 (line 33) and the questions-index note (line 203). Five mutation history shapes confirmed:

- Weight change: line 166 — matches canonical form with `times-deployed`, `times-user-depth-flagged`, `confidence-distribution` usage signal. Correct.
- New question: lines 172–174 — `created:` / `source:` / `weight history:` triple. Matches Source 4 verbatim.
- Retirement: line 180 — ISO date + "retired —" + reason + retrospective session. Correct.
- Merge (retiring): line 186 — `merged into {surviving-id}`. Correct.
- Merge (surviving): lines 192–194 — concatenated history with `(from merged question {retired-id})` marker + merge receipt. Correct.
- Framework-definition adjustment: line 199 — footer note with ISO date, specific change, retrospective session evidence; lens rename records old/new ids. Correct.

Question-detail sections (Purpose / Expectation / History) are named in Phase 3 execution prose at line 123 and structural validation at line 127. Element 2's body does not enumerate all three section names by H2 heading in a dedicated sub-section — line 161 references only "the question-detail template's History section (init File 6)". However, Phase 3 is the execution context where those sections matter operationally, and the detail-file shape is fully specified there. The evaluator prompt locates this check under S6C as a confirm-presence audit; the sections are present in the SKILL, just housed in Phase 3 rather than duplicated into Element 2. This is an authoring convention consistent with discovery's counterpart (discovery's Element 2 also does not enumerate the section headers explicitly within its own body). Assessed as no finding — the shape is documented in the SKILL.

Framework-detail sections (Coverage map / Facilitator notes) are named in context-loading step 5 (line 32) and Phase 3 structural validation (line 127) but not explicitly enumerated within Element 2's framework-definition adjustment sub-section. The framework-definition adjustment shape at line 199 refers to "the relevant section" without naming the specific headings. This parallels discovery's treatment. The sections ARE named at line 127 in a validation context and at line 32 in loading context. Assessed as no finding — documentation is present in the SKILL; the evaluator prompt's intent is to confirm the schema is captured, not to mandate the exact subsection location within Element 2.

**Pin sentence audits**

Element 1 pin sentence at line 153: "The session-artefact appendix shapes read here mirror `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the canonical source for per-framework session artefact format) and `.frameworks/brand/routes/init/SKILL.md` File 2 (session template scaffolded by `/brand init`); any drift is a finding." — names both sources (bcf-5-2 Element 3 + bcf-1-3 File 2). Verbatim as required.

Element 3 pin sentence at line 221: "This synthesis shape mirrors `.frameworks/brand/routes/init/SKILL.md` File 3 (category-synthesis template scaffolded by `/brand init`); any drift is a finding. Do not introduce novel sections beyond the five named." — names bcf-1-3 File 3. Verbatim as required.

Both pin sentences present and correctly anchored. No finding.

### S7 — Per-mutation history-entry shape verification

All five shapes verified:

- **Weight change** (line 166): includes `times-deployed={N}`, `times-user-depth-flagged={M}`, `confidence-distribution={high:X, medium:Y, low:Z}` — usage-signal context present. Correct.
- **New question** (lines 172–174): `created: {ISO-date}` + `source:` naming retrospective context + `weight history: [initial: {N} at {ISO-date}]`. Three-part shape confirmed. Correct.
- **Retirement** (line 180): ISO date + `retired —` + reason + retrospective-session attribution. Correct.
- **Merge** (lines 185–195): retiring side carries `merged into {surviving-id}` at line 186; surviving side carries `(from merged question {retired-id})` marker at line 192 + merge receipt at line 194. Both retiring and surviving shapes documented. Correct.
- **Framework-definition adjustment** (line 199): footer note shape with ISO date, specific change, retrospective evidence; lens rename records old/new lens ids. Correct.

No missing or shape-drifted entries. No finding.

### S8 — Per-Category Facilitator Notes + Boundaries + What-Route-NOT-Do

**Per-Category Facilitator Notes**:

Three paragraphs confirmed at lines 242, 244, 246: `**Verbal**`, `**Visual**`, `**System**`. Discovery's four categories (identity/positioning/audience/messaging) are not present. Each paragraph carries brand-category-specific signal characteristics:

- Verbal: nine frameworks named; Logic-Treatment legibility observation; provenance coverage pattern (Brand purpose, Audience, Core message cited; light coverage of Brand narrative / Three-words is signal). Brand-specific. Correct.
- Visual: asymmetric depth signal; reference-gathering volume minimums; Logic-Treatment hardness for visual principles; distilled-principles as cleanest logic candidates; provenance skew toward Audience/Core message. Brand-specific. Correct.
- System: structured-form-fill rhythm; token-architecture as substrate; Logic-Treatment mixed pattern; thin provenance coverage; heavy-provenance-in-System-session as re-grounding signal. Brand-specific. Correct.

No finding.

**Boundaries**:

All required statements confirmed:

- Main thread / no sub-agents — line 250.
- Three phase gates required; Phase 2 → Phase 3 load-bearing — line 252.
- One subject + one category; cross-category is synthesise-system; cross-subject out of scope — line 254.
- Does not run init; two refusal branches named — line 256.
- Does not run a brand-framework session — line 258.
- Three narrow write paths named in full — lines 260–262.
- Every other file read-only; session artefacts immutable — lines 262–263.
- No mutation without history entry — line 264.
- Single commit with per-file staging; never `git add .` or `-A` — line 266.

No finding.

**What This Route Does NOT Do**:

All required negative-scope statements confirmed:

- Does not modify `.claude/` or `.frameworks/` — line 270.
- Does not invoke any other skill — line 272.
- Does not run project tooling beyond per-corpus structural checks and Element 4's git ops — line 274.
- Does not skip commit step — line 276.
- Does not synthesise across categories or subjects — line 278.
- Does not mutate session artefacts — line 280.
- Does not introduce synthesis sections beyond the five named — line 282.

No finding.

---

## Phase P — Pattern-Parity

Discovery spine: 8 H2 sections + 3 Phase H3s + 4 Element H3s = 15 headings.
Brand spine: 8 H2 sections + 3 Phase H3s + 4 Element H3s = 15 headings. Identical structure.

Expected variances confirmed at exactly the five documented surfaces:

1. Context Loading: 9 loads (brand) vs 8 (discovery). Step 3 is the foundation check added for brand. Confirmed.
2. Pre-init Refusal: 2 branches (brand) vs 1 (discovery). Branch 1 for missing discovery foundation; Branch 2 for missing brand tree. Confirmed.
3. Element 1: 5 in-memory structures (brand) vs 3 (discovery). Logic-Treatment tag inventory + provenance-citation coverage added. Confirmed.
4. Element 3: 5 synthesis sections (brand) vs 3 (discovery). Weight-promotion candidates + Emerging questions added. Confirmed.
5. Per-Category Facilitator Notes: 3 paragraphs (brand: verbal/visual/system) vs 4 (discovery: identity/positioning/audience/messaging). Confirmed.

No unexpected structural divergence. No finding.

---

## Phase Q — Qualitative Review

### Q1 — Cross-source schema parity (load-bearing)

Bi-directional pinning held. Two pin sentences present and correctly anchored (lines 153 and 221). Element 1's six keys match Source 1 byte-for-byte. Element 3's five sections match Source 2 byte-for-byte (including `## Cross-framework patterns` vs discovery's `## Cross-session patterns`). Element 2's five mutation history shapes match Sources 3+4+5. No drift on any of the three parity surfaces. No finding.

### Q2 — Phase 2 → Phase 3 human-approval gate discipline

Gate sentence at line 117 is verbatim: "Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3." Load-bearing framing stated at lines 87–88 (no autonomous transition) and restated in Element 2 at line 159 ("This is the route's load-bearing semantic"). No softening language. No autonomous transition proposed. No finding.

### Q3 — Brand-specific signal extensions (Element 1)

Logic-Treatment tag inventory documented as a distinct in-memory structure at line 147 with clear field-level shape: `artefact-name`, `tag-distribution` (logic vs treatment counts), `rationale-snippets` (deduplicated). Tag-distribution aggregation framing present — counts `logic` vs `treatment` occurrences across all sessions. No finding.

Provenance-citation coverage documented as a distinct in-memory structure at line 149 with clear field-level shape: `foundation-section`, `times-cited`, `citing-frameworks`. Aggregation framing present — counts sessions per foundation section. No finding.

### Q4 — Synthesis shape "hold, not resolve" discipline

"Hold, not resolve" framing stated at line 210: "states the 'hold, not resolve' discipline explicitly — the synthesis surfaces tensions rather than resolving them". Present in the opening paragraph description of Element 3.

Citation-required-for-every-claim rule stated at line 217: "Every claim in the synthesis cites the session artefact or artefacts it comes from; no free-floating assertion."

Weight-promotion candidates section described as surfacing candidates under human approval (line 213: "These are the explicit corpus-mutation candidates surfaced from Phase 1's per-question usage profile") — not auto-promotion; approval discipline from Phase 2 gate applies. Consistent with line 151: "The retrospective does not auto-promote questions based on these counts; it surfaces them to the user in Phase 2 and the user decides." No finding.

### Q5 — Single-commit-covering-all-writes discipline (Element 4)

Single-commit shape at lines 225–234. Rationale stated: "logically inseparable" at line 225. Per-file staging confirmed at line 229: "`git add` paths for each modified question detail file...". "Do not use `git add .` or `-A`" stated explicitly at line 229 and again at line 266. Commit subject line shape `{category}-category retrospective for {subject-id}` at line 230. Update variant `{category}-category retrospective update for {subject-id}` at line 236. All match. No finding.

### Q6 — Per-Category Facilitator Notes brand-specificity

Verbal paragraph (line 242): names nine frameworks explicitly; Logic-Treatment legibility observation is brand-specific and category-appropriate; provenance pattern (Brand purpose / Audience / Core message cited; Brand narrative / Three-words light coverage as signal). Substantive and brand-specific. No finding.

Visual paragraph (line 244): asymmetric depth signal specific to semiotic-positioning and aaker-visual-bridge; reference-gathering volume minimums (8+5+5) from framework facilitator notes; Logic-Treatment `treatment`-band observation for visual principles; distilled-principles Vignelli-style rules as cleanest logic candidates; provenance skew toward Audience/Core message with contextual rationale. Substantive and brand-specific. No finding.

System paragraph (line 246): structured-form-fill rhythm; token-architecture substrate named; Logic-Treatment mixed pattern with specific examples (naming-grammar invariants as `logic`, colour hex as `treatment`); thinner provenance coverage with rationale; heavy-provenance-in-System as re-grounding signal. Substantive and brand-specific. No finding.

No generic facilitation advice; no wrong-category framework ids. No finding.

---

## Phase Po — Skipped

Praxis-/brand-framework infrastructure. Default-skip per markdown-only template.

---

## Phase R — Acceptance Reasoning Audit

**Pass 1 — Enumeration check**

Generator's Acceptance Reasoning covers: Frontmatter, Opening Role Statement, Philosophy and Lifecycle Role, Context Loading on Startup (nine numbered loads + foundation check), Pre-init Refusal (two branches + precedence rule), Phase-Gated Retrospective Flow (three sub-phases with gate sentences verbatim), The Four-Element Contract (Elements 1–4 with sub-field verification), Per-Category Facilitator Notes (three paragraphs), Boundaries (all items), What This Route Does NOT Do (all items), Cross-Source Schema Parity Verification (five canonical pins), File Length, Deviations, Lessons Applied.

All contract elements structurally enumerated. Pass 1: pass.

**Pass 2 — Verification check**

Generator's acceptance claims were verified against the live deliverable during Phase S above. All claims confirmed accurate:

- Line numbers cited in generator result agree with live deliverable (spot-checked lines 2, 34, 42, 87, 101, 117, 131, 153, 155, 166, 172–174, 180, 192, 221, 229, 230).
- Six YAML keys at line 155 match live Source 1.
- Five synthesis sections at lines 211–215 match live Source 2.
- Mutation history shapes match Sources 3+4+5.
- Pin sentences verbatim at lines 153 and 221.
- Per-Category paragraphs carry brand-specific content, not generic advice.
- No deviations claimed; none found.

Pass 2: pass.

---

## Summary

No Critical, High, or Medium findings. The deliverable passes all structural verification phases (S1–S8), pattern-parity phase (P), and qualitative review phases (Q1–Q6). The generator's acceptance reasoning is accurate and complete. The deliverable is a well-formed `category-retrospective` SKILL for the brand framework that extends the discovery counterpart at exactly the specified surfaces without introducing scope drift.
