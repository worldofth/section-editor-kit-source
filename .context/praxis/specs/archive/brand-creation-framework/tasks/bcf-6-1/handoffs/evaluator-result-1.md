# Evaluator Result: bcf-6-1

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

verdict: iterate
iteration: 1
```

---

## Phase Po — Portability Grep

**Skipped.** Deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. Eighteen-consecutive-precedent default-skip per `templates/evaluator/prompt-markdown-only.md` Phase Po codification applies.

---

## Phase S — Structural Verification

### S1 — File presence and length

File present. 291 lines. Within the 280–380 line range. **PASS.**

```
.frameworks/brand/routes/synthesise-system/SKILL.md
291 .frameworks/brand/routes/synthesise-system/SKILL.md
```

### S2 — Frontmatter shape

All six required fields present:

- `name: synthesise-system` — line 2
- `description:` — line 3, non-empty, names five trigger phrases
- `argument-hint: <subject-id> [target=wp]` — line 4, optional `[target=wp]` slot present
- `user-invocable: true` — line 5
- `model: sonnet` — line 7
- `effort: max` — line 8

**PASS.**

### S3 — Required section H2 spine

Seven H2 sections in correct order:

```
12:## Philosophy and Lifecycle Role
24:## Context Loading on Startup
44:## Pre-init / Insufficient-Syntheses Refusal
108:## Phase-Gated Synthesis Flow
148:## The Five-Element Contract
253:## Boundaries
271:## What This Route Does NOT Do
```

Opening role-statement paragraph present between frontmatter and first H2 (line 10). No extra H2 sections borrowed from discovery's synthesise-foundation (the "Per-Section Drafting Notes" H2 is appropriately absent — replaced by Element 1's inline schema enumeration). **PASS.**

### S4 — Phase-Gated Synthesis Flow three-phase shape

Three H3 sub-sections under `## Phase-Gated Synthesis Flow`:

```
112:### Phase 1 — Load
124:### Phase 2 — Draft Bundle Proposal
136:### Phase 3 — Human Acceptance and Write
```

Phase gates (verbatim grep target "Wait for user to explicitly approve moving forward"):

- Phase 1 close gate (line 122): present.
- Phase 2 close gate (line 134): present.
- Phase 3 close gate (line 146): present.

Three hits total. Each phase ends with the canonical gate sentence. Phase 3 contains the human-acceptance gate before the bundle write. No autonomous Phase 2 → Phase 3 transition. **PASS.**

### S5 — Five-Element Contract H3 spine

Five H3 sub-sections in correct order:

```
152:### Element 1 — Bundle Schema
182:### Element 2 — Regeneration Preservation
196:### Element 3 — Provenance Discipline
221:### Element 4 — Commit Discipline
236:### Element 5 — Transform-Not-Author
```

**Element 1 bundle files:** nine required files enumerated at lines 158–174 (`index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/system-prompt.md`, `prompts/{content-type}.md`, `llms.txt`, `llms-full.txt`). Conditional `theme.json` behind `target=wp` at lines 176–178.

**Element 5 four "does NOT" bullets:** present at lines 242–245 (does not invent design tokens; does not author voice constraints/do-dont-pairs/terminology entries; does not invent component rules; does not write per-content-type prompt examples beyond session output).

**PASS.**

### S6 — Cross-Source Schema Parity

All 13 verbatim greps return at least one hit. The external-standard identifiers (`DTCG v1`, `Zeroheight`, `llms.txt`, `llms-full.txt`, `target=wp`, `theme.json`, `provenance-citations`, `logic-treatment-tags`) and voice.yaml field-name identifiers (`persona`, `voice-chart`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`) all present.

**ONE HIGH FINDING — S6-F1:**

The `voice.yaml` schema in Element 1 has an internal inconsistency:

- **Element 1 detailed voice.yaml description (line 164):** `terminology-bank (preferred, banned, synonyms, disambiguation)` — four sub-fields.
- **Element 1 schema-parity assertion paragraph (line 180):** `terminology-bank: {preferred, banned, synonyms}` — three sub-fields, matching spec.md.
- **spec.md Data Models / Bundle outputs (line 293):** `terminology-bank: {preferred, banned, synonyms}` — three sub-fields (canonical source).

The detailed description adds `disambiguation` beyond the canonical set. Per S6: "An added field beyond the canonical set is a High finding." The schema-parity paragraph is correct but the narrative description in the voice.yaml field entry diverges from the canonical spec. The generator's handoff acknowledged this discrepancy but chose to treat it as acceptable supplementary detail; however, the evaluator prompt explicitly classifies any added field beyond the canonical set as High.

**Resolution:** Remove `disambiguation` from the voice.yaml narrative description in Element 1 (line 164) so both the detailed description and the schema-parity paragraph agree with spec.md's three-field form. If `disambiguation` is load-bearing per the terminology-bank framework definition, the appropriate fix is to raise a spec-drift flag in the handoff rather than adding it to the schema unilaterally.

### S7 — Three-branch Pre-init / Insufficient-Syntheses Refusal

Three named branches present:

- **Branch 1 — Discovery foundation absent** (line 48): fires first, takes precedence over Branches 2 and 3. Path `.context/discovery/subjects/{subject-id}/foundation.md (absent)` named. Recovery paths `/discovery discovery {subject-id}` and `/discovery synthesise-foundation {subject-id}` present. "No artefact was written." present.
- **Branch 2 — Brand tree absent** (line 69): fires when foundation IS present. `.context/brand/ tree does not exist on disk` named. Recovery path `/brand init {subject-id}` present. "No artefact was written." present.
- **Branch 3 — Insufficient category syntheses** (line 86): files with concrete paths at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` named. Recovery path `/brand category-retrospective {subject-id} {category}` present. "No artefact was written." present.

Precedence logic explicitly stated: "Takes precedence over Branches 2 and 3 — the foundation check fires before the brand-tree check and the syntheses check." Context Loading steps 3–5 order correct. **PASS.**

### S8 — Boundaries + What-Route-NOT-Do required statements

**Boundaries section (lines 253–269):**

- Runs in main conversation thread, does not spawn sub-agents: ✓ (line 255)
- Three phase gates required, Phase 2 → Phase 3 gate is human-acceptance-before-write anchor: ✓ (line 257)
- Scope is one subject per invocation: ✓ (line 259)
- Write-scope is bundle subdirectory only (`.context/brand/subjects/{subject-id}/system/`): ✓ (line 261)
- Read-scope bounded / AC11 lazy-context-loading: ✓ (line 265)
- Commit-step is part of Phase 3's responsibility / one run = N files = one commit: ✓ (line 263)
- Prose-over-lists communication style reference: ✓ (line 269)
- **Transform-not-author cross-reference to Element 5: ABSENT from Boundaries section.** The reference appears only in What-Route-NOT-Do (line 279), not in Boundaries.

**ONE MEDIUM FINDING — S8-F1:** The Boundaries section is missing the explicit transform-not-author cross-reference to Element 5 that the evaluator prompt requires. The cross-reference lives in What-Route-NOT-Do but Boundaries should carry it independently to close the structural loop.

**What-Route-NOT-Do section (lines 271–291):**

All ten required negative-scope statements confirmed:
1. does-not-modify-sources: ✓ (line 273)
2. does-not-synthesise-across-subjects: ✓ (line 275)
3. does-not-auto-propagate: ✓ (line 277)
4. does-not-invent-content: ✓ (line 279)
5. does-not-pre-load: ✓ (line 281)
6. does-not-run-validation-or-tests: ✓ (line 283)
7. does-not-skip-commit: ✓ (line 285)
8. does-not-embed-brand-tooling-assumptions: ✓ (line 287)
9. does-not-produce-theme.json-without-target=wp: ✓ (line 289)
10. does-not-handle-unknown-target-values: ✓ (line 291)

Note: Generator handoff counted "eight required negative-scope statements" but all ten are present. Accurate count from independent verification. No conflicting statements between sections.

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's synthesise-foundation

Discovery synthesise-foundation H2/H3 structure:

```
## Philosophy and Lifecycle Role
## Context Loading on Startup
## Pre-init / Insufficient-syntheses Refusal
## Phase-Gated Synthesis Flow
### Phase 1 — Load
### Phase 2 — Draft Proposal
### Phase 3 — Human Acceptance and Write
## The Four-Element Contract
### Element 1 — Foundation Schema
### Element 2 — Regeneration Preservation
### Element 3 — Provenance Discipline
### Element 4 — Commit Discipline
## Per-Section Drafting Notes
## Boundaries
## What This Route Does NOT Do
```

Brand synthesise-system H2/H3 structure:

```
## Philosophy and Lifecycle Role
## Context Loading on Startup
## Pre-init / Insufficient-Syntheses Refusal
## Phase-Gated Synthesis Flow
### Phase 1 — Load
### Phase 2 — Draft Bundle Proposal
### Phase 3 — Human Acceptance and Write
## The Five-Element Contract
### Element 1 — Bundle Schema
### Element 2 — Regeneration Preservation
### Element 3 — Provenance Discipline
### Element 4 — Commit Discipline
### Element 5 — Transform-Not-Author
## Boundaries
## What This Route Does NOT Do
```

Variance is entirely at the documented brand-extension surfaces:
- Phase 2 renamed from "Draft Proposal" to "Draft Bundle Proposal" — acceptable and self-explanatory.
- "Four-Element Contract" → "Five-Element Contract" — intentional extension, not a deviation.
- Element 1 renamed "Foundation Schema" → "Bundle Schema" — correct brand-extension.
- Element 5 "Transform-Not-Author" added — the spec-required fifth element.
- "Per-Section Drafting Notes" absent — acceptable; replaced by Element 1's inline schema enumeration.

No unexpected structural divergences. **PASS.**

### P2 — Frontmatter parity

Both SKILLs carry the same six fields (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`). Brand SKILL's `argument-hint` adds `[target=wp]` optional slot — the documented brand-extension. **PASS.**

### P3 — Cross-source schema parity (deliverable ↔ spec.md Data Models)

Spec.md Data Models / Bundle outputs (line 293) confirmed:
```
{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}
```

SKILL Element 1 schema-parity paragraph (line 180) matches spec verbatim — three sub-fields for terminology-bank. **PASS for schema-parity paragraph.**

**HIGH FINDING (same as S6-F1):** Element 1 narrative description (line 164) adds `disambiguation` as fourth terminology-bank sub-field. This is the P3 confirmation of the S6 finding. Not a separate additional finding — same root cause, same fix.

rules.json schema confirmed matches spec. tokens.json DTCG v1 confirmed.

### P4 — Session-artefact schema parity (deliverable ↔ bcf-5-2 runner)

All six keys from brand-framework SKILL.md Element 3 appear in synthesise-system:
- `questions-deployed`: referenced at line 213 (walkability chain) and line 215 (six-key schema named explicitly)
- `lenses-touched`: line 116 (Phase 1 extraction) and line 215
- `logic-treatment-tags`: line 116 and line 215
- `provenance-citations`: line 116 and line 215
- `session-retrospective-notes`: line 116 and line 215
- `re-entry-markers`: line 215

Nested subfield shapes for `logic-treatment-tags` and `provenance-citations` explicitly described at line 215: "The `provenance-citations` array carries entries of the shape `{foundation-section: "H2-title-string"}`." Schema cross-reference to brand-framework SKILL Element 3 and init SKILL File 2 present. **PASS.**

### P5 — Category-synthesis schema parity (deliverable ↔ bcf-5-3 retrospective)

The category-retrospective SKILL defines five H2 section names for the synthesis file:
- `Tensions held`
- `Cross-framework patterns`
- `Weight-promotion candidates`
- `Emerging questions`
- `Session citations`

Presence in synthesise-system SKILL:

```
114: ...which workshop sessions it cited (from its Session citations H2), which lenses landed deepest
     (from Cross-framework patterns), which tensions remain unresolved (from Tensions held)...
120: ...category-synthesis tensions (an unresolved tension from Tensions held that affects bundle composition).
```

- `Session citations`: ✓ (line 114)
- `Cross-framework patterns`: ✓ (line 114)
- `Tensions held`: ✓ (lines 114, 120)
- `Weight-promotion candidates`: **ABSENT**
- `Emerging questions`: **ABSENT**

**ONE MEDIUM FINDING — P5-F1:** Two of the five category-synthesis H2 section names (`Weight-promotion candidates` and `Emerging questions`) are absent from the synthesise-system SKILL's synthesis-file consumption description. The SKILL names the three sections it uses as source material (cross-framework patterns, tensions held, session citations) but does not name the two sections it implicitly ignores (`Weight-promotion candidates` and `Emerging questions` are signal about corpus mutations, not synthesis inputs). Per P5: "missing reference is a Medium finding." The fix is to name all five section names in Phase 1 (or Element 3) and explicitly note that the route reads the first three as synthesis inputs while the last two (`Weight-promotion candidates`, `Emerging questions`) are not consumed by synthesise-system (they are corpus-mutation candidates for `review-questions`).

---

## Phase Q — Qualitative Review

### Q1 — Bundle file completeness

All nine required bundle files enumerated in Element 1 with schema descriptions:

- `index.html` (line 158): inline colour swatches, type samples, mermaid/SVG diagrams, standalone HTML, no external dependencies. Schema description present.
- `index.md` (line 160): markdown mirror, AI-consumable source. Schema description present.
- `tokens.json` (line 162): DTCG v1, three-tier model, lifecycle metadata. Schema description present.
- `voice.yaml` (line 164): full schema enumerated. Schema description present (with noted discrepancy on terminology-bank sub-fields — see S6-F1).
- `rules.json` (line 166): Zeroheight pattern, full JSON shape shown. Schema description present.
- `prompts/system-prompt.md` (line 168): compiled brand voice as Claude system prompt. Schema description present.
- `prompts/{content-type}.md` (line 170): six required content types enumerated (`hero-headline`, `button`, `error-message`, `onboarding`, `social-post`, `blog-opener`). Schema description present.
- `llms.txt` (line 172): AI crawler index, under-5K-token target, llmstxt.org convention referenced. Schema description present.
- `llms-full.txt` (line 174): full bundle prose concatenated. Schema description present.

Optional `theme.json` (lines 176–178): conditional on `target=wp` explicitly stated. **PASS.**

### Q2 — Transform-not-author discipline operationalised

Element 5 (lines 236–251): fully present and operationalised.

Four "does NOT" bullets at lines 242–245: ✓
Rationale paragraph (line 247): names all three load-bearing reasons — idempotency under regeneration, audit trail, regeneration-preservation coherence. ✓
Recovery offer (line 249): "Should I produce a partial bundle and note the gap in `llms.txt`, or pause here and recommend running `/brand brand-framework {subject-id} voice-system` first?" ✓ **PASS.**

### Q3 — Regeneration-preservation discipline

Element 2 (lines 182–194): three rules present.

1. Changes-only-on-update (line 186): "propose changes-only against the existing bundle rather than full replacement." Per-file diff, not full replacement. ✓
2. Preserve-human-edited-content (lines 188–189): "preserve any bundle file content the user has edited unless the source artefacts have demonstrably moved." ✓
3. Pause-on-conflict (lines 190–191): "the skill surfaces both versions side by side and asks the user to choose, edit, or defer. The skill does not silently overwrite. The skill does not heuristically reconcile." ✓

First-run-mode trivialisation (lines 192–193): "The first-run case (no existing bundle) is simpler... The three rules above reduce to first-run trivialities when no prior bundle exists." ✓ **PASS.**

### Q4 — Provenance discipline (citations walkability)

Element 3 (lines 196–219):

- Every bundle file carries provenance citations: confirmed — "Every bundle file carries provenance back-citations" (line 198). ✓
- Citation format specified per file type (line 200–211): markdown/YAML/JSON/HTML/theme.json formats each specified. ✓
- Walkability claimed (line 213): "Citations are walkable: bundle file → session artefact → workshop session's `questions-deployed` array → original question text." ✓
- Free-floating content without citations is named as a finding (line 217). ✓ **PASS.**

### Q5 — Schema parity with external standards

- DTCG v1 (line 162): three-tier model named (primitive / semantic / component). Lifecycle metadata extensions named (`$extensions.brand.status: active | deprecated | sunset`, `$extensions.brand.replacedBy`). ✓
- Zeroheight (line 166): JSON shape `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}` fully described. do/don't/caution three-value enum explicit. ✓
- llms.txt (line 172): purpose named (AI crawler index), under-5K-token target named, convention referenced. ✓
- voice.yaml schema: all top-level fields with sub-field shapes (voice-chart's five sub-fields, terminology-bank sub-fields). **See S6-F1 for the terminology-bank discrepancy.** ✓ (aside from noted finding)

**PASS** (aside from S6-F1 finding, which is tracked above).

### Q6 — Lazy-context-loading discipline preservation

Context Loading section closing paragraph (line 42): lazy-context-loading bound stated. Bound: "three syntheses + one foundation + one registry + up to 24 session artefacts... + optional preferences + optional existing bundle. Per AC11 lazy-context-loading discipline."

Boundaries section (line 265): "The route does not pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md` and does not pre-load the question corpus at `.context/brand/questions/{framework-id}/`. Per AC11 lazy-context-loading discipline."

AC11 referenced explicitly in Boundaries: ✓. No framework definition pre-loading. No question corpus pre-loading. **PASS.**

### Q7 — Single-voice main-thread operation

Philosophy section (line 20): "Single-voice facilitation in the main conversation thread; no sub-agent dispatch." ✓
Boundaries section (line 255): "Runs in the main conversation thread. Does not spawn sub-agents." ✓
Commit step is route's own discipline, not invocation of another skill: explicitly stated in Boundaries (lines 263, 267). ✓ **PASS.**

### Q8 — Visual-rich HTML rendering description

Element 1 `index.html` description (line 158): "Embeds inline colour swatches (background-coloured divs or SVG), type samples (rendered text in each typeface and weight), simple diagrams (mermaid where appropriate, inline SVG otherwise)... The HTML is standalone — no external script dependencies; CSS inline or in a single embedded `<style>` block. Opens in a browser without setup." All required elements present. No external dependency mentions. **PASS.**

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Generator handoff (`handoffs/generator-result-1.md`) Acceptance Reasoning section is substantive and non-boilerplate:

- Phase gates: verbatim gate text quoted per phase with approximate line numbers (lines ~108, ~130, ~145). Specific.
- Frontmatter: all six fields enumerated with line numbers (lines 1–9).
- Philosophy section: four required framings named with inline quotes.
- Context Loading: nine loads enumerated in order with explicit reasoning for steps 3, 4, 5 ordering.
- Three-branch refusal: all three branches named with verbatim recovery-path strings quoted.
- Five-Element Contract: all five elements named with per-element content.
- Cross-source schema parity: 13 self-check greps confirmed as passing with per-identifier hit locations.
- Boundaries: required statements enumerated.
- What-Route-NOT-Do: eight statements enumerated (under-count — actual ten — but content is substantive).

**PASS.** The handoff maps each prescribed contract element to verifiable file locations and is not boilerplate.

One noted gap: the handoff under-counts What-Route-NOT-Do as "eight" when ten are present. This is an over-conservative under-claim, not a fabrication — independent verification confirms the file has all ten required statements.

### Pass 2 — Independent verification

**Phase gates verbatim:** Confirmed. Handoff's cited gate text matches the file exactly at lines 122, 134, 146.

**Element 1 nine-file enumeration against spec.md Data Models:**

- All nine file names match spec.md line 293 and surrounding bundle outputs section. ✓

**Contradiction found on terminology-bank sub-fields:**

Handoff claims (Acceptance Reasoning, Cross-source schema parity section): "The voice.yaml schema in Element 1 matches `spec.md` Data Models byte-for-byte: `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`."

Spec.md line 293 (canonical source): `terminology-bank: {preferred, banned, synonyms}` — three sub-fields.

SKILL line 164 (Element 1 detailed voice.yaml description): `terminology-bank (preferred, banned, synonyms, disambiguation)` — four sub-fields.

The handoff's byte-parity claim is only partially true: the schema-parity assertion paragraph (line 180) is correct and matches the spec, but the Element 1 narrative description (line 164) diverges by adding `disambiguation`. The handoff acknowledges this in its Deviations section ("The SKILL includes it as supplementary detail only") but presents it as not a structural finding. The evaluator reaches a different conclusion: the element-level inconsistency (two statements in the same Element 1 that disagree about the sub-field count) is a High finding per S6's "added field beyond the canonical set" rule.

**Element 5 four "does NOT" bullets:** Confirmed at lines 242–245 with rationale paragraph at line 247.

**Three refusal branches:** Confirmed. All verbatim recovery-path strings present. "No artefact was written." present in all three.

---

## Findings Summary

| ID | Phase | Severity | Description |
|----|-------|----------|-------------|
| S6-F1 / P3 | S6, P3, A-Pass2 | High | `terminology-bank` sub-field count inconsistency in Element 1: the detailed voice.yaml description (line 164) names four sub-fields (`preferred, banned, synonyms, disambiguation`) while the schema-parity paragraph (line 180) and spec.md Data Models (line 293) both specify three sub-fields (`preferred, banned, synonyms`). The added field `disambiguation` is beyond the canonical set. Fix: remove `disambiguation` from the detailed description in line 164 OR raise as an explicit spec-drift flag — do not silently add it to the schema. |
| P5-F1 | P5, Q | Medium | Two of five category-synthesis H2 section names are absent from the synthesise-system SKILL's synthesis-file consumption description: `Weight-promotion candidates` and `Emerging questions` appear in the category-retrospective SKILL's synthesis output schema but are not named in the synthesise-system Phase 1 or Element 3 sections. Fix: add explicit reference to all five synthesis section names in Phase 1's synthesis-reading instruction, noting which sections are consumed as synthesis inputs and which (Weight-promotion candidates, Emerging questions) are acknowledged-but-not-consumed. |
| S8-F1 | S8 | Medium | The Boundaries section is missing an explicit transform-not-author cross-reference to Element 5. The cross-reference appears in What-Route-NOT-Do (line 279: "Per Element 5 (Transform-Not-Author)") but not in Boundaries itself. Fix: add a sentence to the Boundaries section explicitly naming the transform-not-author discipline and cross-referencing Element 5 — e.g., "The synthesis is a TRANSFORM, not original authorship; see Element 5 (Transform-Not-Author) for the four discipline constraints." |

**Verdict:** One High finding (S6-F1) plus two Medium findings (P5-F1, S8-F1). Per the verdict rule: "A single High plus multiple Medium findings produces Retry."

---

## Recommended Next Steps

**For the generator (iteration 2):**

1. **Fix S6-F1 (High):** Align the voice.yaml detailed description in Element 1 (line 164) with the spec's three-field terminology-bank schema. The line currently reads `terminology-bank (preferred, banned, synonyms, disambiguation)` — change to `terminology-bank (preferred, banned, synonyms)` to match spec.md Data Models line 293 and the Element 1 schema-parity paragraph (line 180). If `disambiguation` is genuinely required (per spec line 87's framework-level description), the appropriate fix is to add a spec-drift note — not to silently expand the schema in the SKILL.

2. **Fix P5-F1 (Medium):** In Phase 1's synthesis-reading instruction (around line 114), add all five H2 section names from the category-retrospective synthesis output. Explicitly note that `Tensions held`, `Cross-framework patterns`, and `Session citations` are the three sections consumed as synthesis inputs for bundle composition, and that `Weight-promotion candidates` and `Emerging questions` are present in the synthesis file but are corpus-mutation signal (consumed by `review-questions`, not by `synthesise-system`).

3. **Fix S8-F1 (Medium):** Add an explicit transform-not-author cross-reference to Element 5 in the Boundaries section (between the commit-discipline paragraph and the lazy-context-loading paragraph is the natural insertion point).

All three fixes are small, targeted edits to the SKILL. No structural change is required.
