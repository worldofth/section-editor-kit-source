# Evaluator Result — disc-6-1: category-retrospective SKILL.md

**Iteration**: 1  
**Verdict**: `iterate`

---

## Phase S — Structural Verification

### S1. File existence

`.frameworks/discovery/routes/category-retrospective/SKILL.md` exists. PASS.

### S2. H2 headings — FINDING (HIGH)

```
rg -n "^## " .frameworks/discovery/routes/category-retrospective/SKILL.md
```

Output (structural H2s, excluding two false positives inside fenced code blocks at lines 237 and 253):

```
12:## Philosophy and Lifecycle Role
20:## Context Loading on Startup
38:## Pre-init Refusal
57:## Phase-Gated Retrospective Flow
118:## The Three-Element Contract
176:## Per-Category Facilitator Notes
188:## Boundaries
210:## What This Route Does NOT Do
224:## History-Field Mandate
```

**Nine structural H2 headings found. The spec requires exactly eight.** The canonical eight are all present in the correct order. The extra heading is `## History-Field Mandate` at line 224 — a standalone section containing per-mutation-type history entry templates (weight change, new question, retirement, merge, framework-definition adjustment).

The history-field mandate content is correct in substance and the mandate itself is already stated twice in the canonical sections: at Element 2 (line 158, "no mutation without a history entry, no exceptions") and at Boundaries (line 208, "Every corpus mutation in Phase 3 records a history-field entry... No mutation without a history entry."). The per-mutation-type templates in the `## History-Field Mandate` section duplicate and expand the content from `retrospective-design.md`'s "History-field mandate" section. Placing them in a ninth standalone H2 violates the structural spec.

**Required fix**: Remove the `## History-Field Mandate` H2 section. Its content (the per-mutation-type history entry templates) should either be folded into Element 2 (Human-Approval Gate) or moved into the Boundaries section's history-mandate paragraph, or optionally referenced from Element 2 pointing to the design doc. The eighth canonical H2 is "What This Route Does NOT Do" — the file must end there.

Note on false positives: `rg -n "^## "` matched two lines inside fenced code blocks — `## History` at lines 237 and 253 (both are template literals for question-detail file History sections within code fences at lines 236-242 and 252-258 respectively). These are not structural headings.

### S3. H3 headings

```
rg -n "^### " .frameworks/discovery/routes/category-retrospective/SKILL.md
```

Output:

```
61:### Phase 1 — Analysis
75:### Phase 2 — Dialogic Review
94:### Phase 3 — Execution
122:### Element 1 — Signal Aggregation
152:### Element 2 — Human-Approval Gate
160:### Element 3 — Category Synthesis Format
```

Three Phase H3s and three Element H3s — exactly three-and-three as specified. No Phase 4 contamination. No Element 4. PASS.

### S4. Git status

Working tree shows only the declared deliverables: new `.frameworks/discovery/routes/category-retrospective/SKILL.md`, the generator's handoff files (`handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`), and the modified `handoffs/index.yaml`. No undeclared changes. PASS.

---

## Phase P — Pattern-Parity

### P1. Phase gate count

```
rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/category-retrospective/SKILL.md
```

Result: **5**. Exceeds the minimum of 3. PASS.

### P2. Frontmatter shape parity

Six fields present:
- `name: category-retrospective` — correct.
- `description` — opens with "Run a dialogic retrospective across a category's session artefacts for a subject, propose corpus mutations under human approval, and write or update the category synthesis document holding tensions explicitly." Carries retrospective-specific trigger phrases: "run category retrospective", "retrospective for identity/positioning/audience/messaging", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}". Correct.
- `argument-hint: <subject-id> <category>` — correct.
- `user-invocable: true` — correct.
- `model: opus` — correct.
- `effort: max` — correct.

PASS.

### P3. Heading convention parity

H2 for top-level sections, H3 for Phase and Element subsections. Prose-over-lists convention holds throughout the dialogue sections (Phase 2 instructions, Phase 1 aggregation descriptions, Per-Category Facilitator Notes). PASS.

---

## Phase Po — Portability Grep

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/category-retrospective/
```

Zero hits. PASS.

---

## Phase Q — Qualitative Review

### Q1–Q2. Internal coherence

The file is internally coherent. Cross-references between elements are accurate: Phase 3's execution prose references "Element 2 and the History-Field Mandate section below" (line 96), Element 2 references "History-Field Mandate below" (line 158), and Boundaries references the mandate in prose. No half-edits, no leftover placeholders. The Boundaries section names scope as "one subject and one category per invocation" (line 194).

The cross-reference to "History-Field Mandate section below" in Element 2 (line 158) and Phase 3 (line 96) is structurally coupled to the ninth H2 — removing the standalone section will require these internal cross-references to be updated to point to Element 2's inline mandate or the Boundaries paragraph.

### Q3. Trigger-phrase discrimination

Trigger phrases are retrospective-specific: "retrospective", "aggregate sessions", "synthesise category sessions", "mutate corpus for". Not generic discovery-session phrases. PASS.

### Cross-source schema parity

**Element 4 appendix-key parity**:

```
diff /tmp/disc-6-1-eval-keys-identity.txt /tmp/disc-6-1-eval-keys-retrospective.txt
```

No diff output — both files reference exactly the same five hyphenated keys: `` `lenses-touched` ``, `` `questions-deployed` ``, `` `re-entry-markers` ``, `` `session-retrospective-notes` ``, `` `skipped-frameworks` ``. Zero drift. PASS.

**Divergent-key grep (underscore forms)**:

```
rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/category-retrospective/SKILL.md
```

Zero hits. PASS.

**Canonical-source pin in Element 1** (line 150):

> "The appendix shapes read here mirror `discovery-identity`'s Element 4 (the canonical source for category-session artefact format) and init's File 2 session template; any drift is a finding."

Hit confirmed. PASS.

**Synthesis-shape parity with init's File 3**:

All three phrases appear:
- "Tensions held" — lines 79, 112, 166 (×2), 174, 186, 222
- "Cross-session patterns" — lines 80, 112, 167, 174, 222
- "Session citations" — lines 112, 168, 174, 222

PASS.

**Canonical-source pin in Element 3** (line 174):

> "This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding."

Hit confirmed. PASS.

### Human-approval gate placement

- Phase 2 ends with the gate at line 92: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."* PASS.
- Phase 3 opens at line 94 with "Apply the approved mutations in this order" — no autonomous-mutation language. PASS.
- Element 2 documents the gate as load-bearing, naming the overfitting-to-one-subject risk and stating "the route's load-bearing semantic, not an implementation detail" (line 154). PASS.

### Write-scope discipline

All three write paths are enumerated in the Boundaries section:

1. `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` at line 202.
2. `.context/discovery/questions/{framework-id}/` at line 203.
3. `.context/discovery/frameworks/{framework-id}.md` at line 204.

Session-artefact immutability: "Session artefacts under `.context/discovery/subjects/{subject-id}/sessions/` are immutable records of what happened in the workshop" (line 206) and "Does not mutate session artefacts. Sessions are read-only from the retrospective's perspective." (line 220). Two hits. PASS.

Cross-subject scope boundary: "Scope is **one subject and one category per invocation**" (line 194). PASS.

### Tension-holding discipline

"Hold, not resolve" language at multiple sites: frontmatter description (line 3), Element 3 opening paragraph description (line 165), Tensions-held section description (line 166), Phase 2 Dialogic Review (line 90). PASS.

Anti-tension-resolution grep:

```
rg -in "resolves tensions|reconcile.+framework|decide which framework|resolve.+difference" .frameworks/discovery/routes/category-retrospective/SKILL.md
```

One hit at line 67: "places where two session artefacts or two frameworks produced answers that do not fully reconcile, whether within a framework's own lenses or across two frameworks' lenses on a related register."

**This is a false positive.** The phrase "do not fully reconcile" identifies where tensions exist — it is tension-identification language, not resolution-oriented prose. The pattern `reconcile.+framework` matched because "reconcile, whether within a framework" appears in the same clause. No resolution-oriented prose is present. PASS.

### Three-phase structure

Phase H3 names: "Phase 1 — Analysis", "Phase 2 — Dialogic Review", "Phase 3 — Execution". No Phase 4. Three-element contract has exactly three elements. PASS.

### History-field mandate

Multiple hits across the file:
- Phase 3 prose at line 96: "with a history entry appended for every mutation without exception"
- Element 2 at line 158: "no mutation without a history entry, no exceptions"
- Boundaries at line 208: "Every corpus mutation in Phase 3 records a history-field entry... No mutation without a history entry."
- The `## History-Field Mandate` section at lines 224-264 (this is the structural finding — see Phase S2)

The mandate content exceeds the minimum two-hit requirement. The finding is structural (extra H2), not substantive (mandate is well-stated). PASS on mandate coverage; finding remains on H2 count.

### Per-Category Facilitator Notes

Section at lines 176-186. Four paragraphs, one per category:

- **Identity** (line 180): Names frameworks (ikigai, dharma, golden-circle, archetypes), distinctive rhythm (richest tension material, four-circle synthesis, values-as-ranked, aspired-vs-inhabited), tension candidate range (2-4). Paragraph would not make sense with a different category name. PASS.
- **Positioning** (line 182): Names frameworks (dunford-positioning, three-word-brief, jobs-to-be-done), distinctive rhythm (convergence over tension-holding, weight signals dominate), specific tension type when it does surface (market-framing vs customer-perspective). Category-specific. PASS.
- **Audience** (line 184): Names frameworks (ideal-client, empathy-map, cx-journey), distinctive signal (asymmetric lens-depth, cx-journey depth gradient), coverage gap pattern (empathy-map pains/gains when cx-journey has detailed journey stages). Category-specific. PASS.
- **Messaging** (line 186): References the IS-vs-SOUNDS signal between positioning's `three-word-brief` and messaging's `three-word-brief-voice`. Names StoryBrand and value-proposition as weight-promotion candidate sources. Describes cross-category signal and how to surface it in the synthesis. Fully category-specific. PASS.

All four paragraphs are category-specific, not boilerplate. PASS.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The generator's `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates items with line citations and verbatim sentences rather than narrating presence. Assessment per required item:

- **Phase gates**: Three gates cited with line numbers (73, 92, 116) and verbatim sentences. SUBSTANTIVE.
- **Three-element contract**: Each element cited with H3 location and field-level claims. Element 1 names the six per-question usage profile fields and the three in-memory structures. Element 2 names the load-bearing rationale and quotes gate sentence. Element 3 names all three synthesis sections and the "hold, not resolve" discipline location. SUBSTANTIVE.
- **Boundaries**: Each required statement enumerated with line numbers. SUBSTANTIVE.
- **Pre-init refusal**: Three required elements cited with verbatim excerpts. SUBSTANTIVE.
- **Per-category facilitator notes**: Each of four categories has a distinct summary. SUBSTANTIVE.
- **Cross-source schema parity**: Canonical-source pins in Element 1 (line 150) and Element 3 (line 174) cited. Five hyphenated keys named. SUBSTANTIVE.
- **Write-scope narrowness**: Three write paths enumerated with full path templates. Read-only discipline stated. SUBSTANTIVE.
- **History-field mandate**: Cited at three locations (Element 2, Boundaries, History-Field Mandate section). SUBSTANTIVE — though naming the ninth H2 as a citation location rather than flagging it as a structural deviation is a handoff gap (see Pass 2).
- **Tension-holding**: Multiple sites cited including Element 3 at lines 165-166 and Phase 2 at line 89. SUBSTANTIVE.
- **Portability grep**: Confirmed zero hits with the exact pattern. SUBSTANTIVE.

Overall: handoff is substantive throughout. No boilerplate assertions. The handoff gap is the failure to flag the extra `## History-Field Mandate` H2 as a structural deviation.

### Pass 2 — Independent verification

Re-running all parity greps independently:

**Appendix-key diff**: Ran independently — confirmed zero diff between identity and retrospective key sets. Handoff claim holds.

**Canonical-source pin Element 1**: Line 150 confirmed. Handoff claim holds.

**Canonical-source pin Element 3**: Line 174 confirmed. Handoff claim holds.

**Synthesis section names**: All three ("Tensions held", "Cross-session patterns", "Session citations") appear. Handoff claim holds.

**Tension-holding language**: Lines 165-166 confirmed in Element 3. Line 90 confirmed in Phase 2. Handoff claim holds.

**Minor citation imprecision**: The handoff cites "lines 206-210" for the three write paths. The actual numbered-list write paths are at lines 200-204 (lines 202-204 specifically). Lines 206-208 are the "every other file is read-only" paragraph. The paths ARE in the Boundaries section and the content is accurate — this is a minor citation imprecision, not a content discrepancy.

**Structural discrepancy (finding)**: The handoff explicitly cites `## History-Field Mandate` at line 224 as a third site for the history mandate. The Acceptance Reasoning treats this section as a feature rather than flagging it as a ninth H2 outside the canonical eight. The generator's "Deviations: None" claim is incorrect — the extra H2 is a deviation from the structural spec's "exactly eight H2 headings" requirement.

---

## Findings Summary

| ID | Severity | Phase | Finding |
|----|----------|-------|---------|
| F-1 | HIGH | S2 | Extra H2 heading `## History-Field Mandate` at line 224 — spec requires exactly eight H2 headings in canonical order; nine are present. |
| F-2 | LOW | A2 | Minor line-number imprecision in handoff: write-path list claimed at "lines 206-210"; actual numbered paths are at lines 202-204. Content is accurate. |
| F-3 | LOW | A2 | Handoff's "Deviations: None" claim is incorrect — the extra H2 is a deviation. Handoff treats the ninth H2 as a feature without flagging it. |

F-2 and F-3 are informational; they do not independently require iteration. F-1 requires the fix.

---

## Required Fix

Remove `## History-Field Mandate` as a standalone H2 section (lines 224-264). The per-mutation history entry templates it contains should be folded into **Element 2 — Human-Approval Gate**: expand Element 2's prose to include the per-mutation-type template blocks (weight change, new question, retirement, merge, framework-definition adjustment) so the five templates are documented inline within the canonical three-element contract, where Element 2's "no mutation without a history entry" mandate lives. Update the two internal cross-references that currently point to "History-Field Mandate section below" (lines 96 and 158) to point to Element 2 instead.

After the fix, `rg -n "^## " .frameworks/discovery/routes/category-retrospective/SKILL.md` must return exactly eight structural H2 headings (noting that `## History` inside code blocks will still appear in the grep output as false positives — the evaluator checks structural headings, not code-block content).
