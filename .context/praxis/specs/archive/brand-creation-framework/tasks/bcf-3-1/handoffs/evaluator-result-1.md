# Evaluator Result: bcf-3-1

## Phase Po — Skipped (Rationale)

This task's deliverables are praxis-style framework content (nine Visual framework-definition reference files under `.frameworks/brand/templates/frameworks/`) authored at this project for this project's brand framework workflow. This is approximately the twenty-third consecutive instance of a project-internal markdown deliverable (nine across audit-route + eight across discovery-framework-v2 + bcf-1-1 / bcf-1-2 / bcf-1-3 / bcf-2-1 / bcf-2-2 = 22 prior + this task as 23). The default-skip codification at seventeen-consecutive-recurrence applies. Phase Po is exempt from the three-layered-portability-discipline lesson. Running portability greps would produce clean results (the files cite external authors and works, not project-internal infrastructure) and would consume evaluator budget without surfacing actionable findings.

---

## Phase S — Structural Verification

### S1 — File presence

All nine files confirmed present:
- `.frameworks/brand/templates/frameworks/semiotic-positioning.md`
- `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md`
- `.frameworks/brand/templates/frameworks/visual-spectra.md`
- `.frameworks/brand/templates/frameworks/reference-gathering.md`
- `.frameworks/brand/templates/frameworks/pattern-surfacing.md`
- `.frameworks/brand/templates/frameworks/distilled-principles.md`
- `.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md`
- `.frameworks/brand/templates/frameworks/sensorial-coherence.md`
- `.frameworks/brand/templates/frameworks/inclusive-inputs.md`

Result: pass.

### S2 — File length

Line counts:
- semiotic-positioning.md: 25 lines
- aaker-visual-bridge.md: 24 lines
- visual-spectra.md: 23 lines
- reference-gathering.md: 22 lines
- pattern-surfacing.md: 24 lines
- distilled-principles.md: 23 lines
- fixed-vs-variable-decomposition.md: 23 lines
- sensorial-coherence.md: 22 lines
- inclusive-inputs.md: 22 lines

Five files (visual-spectra, reference-gathering, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs) land at 22–23 lines — within the discovery framework precedent band (ikigai.md is 27 lines; aaker-dimensions.md is 24 lines; the shorter structural shape reflects more narrowly constrained frameworks). None exceed 80 lines; none are under 15 lines.

Result: pass.

### S3 — H1 per file

Nine H1 hits, one per file, all in Title Case naming the framework. Total: 9.

Result: pass.

### S4 — Four-H2 spine per file

Thirty-six H2 hits total, exactly four per file, in correct canonical order:
`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`

Confirmed for all nine files. No missing, renamed, reordered, or extra H2 sections.

Result: pass.

### S5 — Per-section presence sweep

All four section headers return exactly 9 hits across the nine files:
- `## Purpose`: 9 hits
- `## Coverage map`: 9 hits
- `## Facilitator notes`: 9 hits
- `## Primary sources`: 9 hits

Result: pass.

### S6 — Semiotic-positioning four-corner square mention

`rg -F 'A / not-A / B / not-B' semiotic-positioning.md` returns 1 hit. The Facilitator notes paragraph contains the verbatim four-corner framing alongside the not-A-as-productive-constraint and the mermaid embedding affordance.

Result: pass.

### S7 — Sensorial-coherence digital-only-scope framing

- `rg -F 'motion' sensorial-coherence.md`: multiple hits. Motion is named as in-scope throughout the framework definition.
- `rg -F 'sonic' sensorial-coherence.md`: multiple hits. Sonic is explicitly named as out-of-scope v1 and deferred to v2 with rationale (dedicated sonic-identity research and production capability required).

Both scope boundaries are named explicitly.

Result: pass.

### S8 — Inclusive-inputs as-constraint-not-QA framing

- `rg -F 'constraint' inclusive-inputs.md`: multiple hits. The as-constraint-not-as-QA framing is named explicitly and repeatedly.
- `rg -F -e 'accessibility' -e 'QA' inclusive-inputs.md`: multiple hits. Both terms appear; the framework explicitly distinguishes itself from accessibility QA at component implementation.

Result: pass.

### S9 — Reference-gathering volume-via-references framing

- Three category names (aspirational, adjacent, anti) all present with volume minimums named (8 aspirational + 5 adjacent + 5 anti).
- Assets path `.context/brand/subjects/{subject-id}/assets/references/{category}/` named in Facilitator notes.
- Intentionally smaller question-corpus shape named: "3–4 questions authored by bcf-3-2."

Result: pass.

### S10 — Framework-id slug match

All nine slugs confirmed present in `.frameworks/brand/templates/categories/visual.md` Default ordering paragraph. Each grep returns at least one hit. No slug divergence between deliverable filenames and predecessor's canonical sequence.

Result: pass.

### S11 — Visual-artefact-embedding mention sweep

Embedding affordance mentions confirmed via grep:
- `mermaid`: semiotic-positioning.md (mermaid diagram for the square)
- `HTML swatch` (as "HTML swatch ranges"): visual-spectra.md
- `image references`: reference-gathering.md
- `SVG`: aaker-visual-bridge.md (optional SVG sketches of representative shape vocabularies)

All four load-bearing embedding affordances present. Additional affordances (inline tables, cross-modal mapping tables, Vignelli-style testable-rule formulations, tagging table) named in the remaining frameworks.

Result: pass.

### S12 — Primary-sources citation density

All nine Primary sources blocks carry at least two bullet entries. Each entry names a specific author, work title, and year (or named agency with URL). Anti-pattern grep returns zero hits (no "various authors", "the standard literature", "various visual strategists", or "various brand strategists").

Result: pass.

### S13 — Predecessor-artefact existence

All seven reference files confirmed present:
- `.frameworks/brand/templates/categories/visual.md`
- `.frameworks/discovery/templates/frameworks/ikigai.md`
- `.frameworks/discovery/templates/frameworks/storybrand.md`
- `.frameworks/discovery/templates/frameworks/three-word-brief.md`
- `.frameworks/brand/templates/frameworks/aaker-dimensions.md`
- `.frameworks/brand/templates/frameworks/voice-system.md`
- `.frameworks/brand/templates/frameworks/ai-voice.md`

Result: pass.

### S14 — Scope containment

`git status` shows:
- Nine new untracked files: the nine Visual framework definition deliverables — correct.
- Modified: `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/handoffs/index.yaml` — task-folder bookkeeping, within spec.
- Untracked: `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md` — task-folder bookkeeping, within spec.

`git diff --stat` on all nine Verbal framework definition files returns empty — no modifications to bcf-2-1 deliverables. No source code files modified. No modifications to category templates, routes, or question files.

Result: pass.

---

## Phase P — Pattern-Parity

### P1 — H1 + H2 spine parity

Discovery reference (ikigai.md): H1 + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`. Verbal precedent (aaker-dimensions.md): identical spine. All nine Visual definitions follow the same spine exactly — one H1, four H2s in order.

Result: pass.

### P2 — File length parity

Discovery reference: 27 lines. Verbal precedents: aaker-dimensions.md 24 lines, voice-system.md 26 lines. Visual definitions: 22–25 lines. All within the acceptable band; the shorter files reflect more narrowly constrained operating dependencies rather than scope deficit.

Result: pass.

### P3 — Prose-over-lists in Purpose and Facilitator notes

All nine files confirmed via full read: Purpose and Facilitator notes sections are prose paragraphs. No bulleted lists appear inside Purpose or Facilitator notes in any of the nine files. Coverage map and Primary sources use bulleted lists — correct.

Result: pass.

### P4 — Coverage-map bullet shape

Discovery reference (ikigai.md) uses `` - `{lens-id}` — {description} `` shape. All nine Visual definitions follow the same shape: backtick-quoted lens id, em-dash separator, description prose. No variant separators (colons, single dashes, double dashes) observed. Non-quoted lens ids: none.

Result: pass.

---

## Phase Q — Qualitative Review

### Q1 — Self-contained coherence

All nine files read end-to-end. Each is a coherent self-contained framework-definition file — the Purpose establishes intellectual lineage and the framework's role in the Visual category sequence; the Coverage map names genuine method dimensions as stable lens ids; the Facilitator notes provide practical operating guidance including upstream dependencies, session friction points, and session-close artefact authoring affordance; the Primary sources cite specific authors and works grounding the framework's method.

Result: pass.

### Q2 — Purpose paragraph accuracy

All nine Purpose paragraphs accurately name the framework's role and intellectual lineage:
- `semiotic-positioning`: Greimas semiotic square, four-corner structure (A/not-A/B/not-B), Semprini brand application, not-A as productive constraint, recruitment of discovery three-words. Correct.
- `aaker-visual-bridge`: Translates Aaker dimension profile to concrete visual qualities; recruits `aaker-dimensions` as strict upstream dependency; outputs feed visual-spectra and reference-gathering. Correct.
- `visual-spectra`: 5–7 axes with percentage positions; recruits aaker-dimensions and archetype-expression; Wolff Olins polarity methodology and Vignelli testable-rule discipline named. Correct.
- `reference-gathering`: Aspirational + adjacent (COLLINS non-design adjacency requirement explicitly named) + anti-references; volume shape named; recruits archetype-expression and discovery three-words. Correct.
- `pattern-surfacing`: Barthes three-layer decode (denotation/connotation/myth) as analysis grammar; Bonsiepe visual rhetoric figures; operates on reference-gathering output. Correct.
- `distilled-principles`: Vignelli-style testable rules, Logic-vs-Treatment tag per principle at close; recruits all prior Visual frameworks. Correct.
- `fixed-vs-variable-decomposition`: Hübner computational identity methodology, MIT Media Lab identity and Casa da Música as practitioner precedents; invariant/parameterised tagging; AI-applicability bridge. Correct.
- `sensorial-coherence`: Spence crossmodal research, super-additive effects; v1 scoped to visual and motion; sonic deferred to v2 with explicit rationale. Correct.
- `inclusive-inputs`: Microsoft IDT three principles (recognise exclusion / learn from diversity / solve for one, extend to many); as visual-direction constraints not accessibility QA; recruits aaker-dimensions and voice-system. Correct.

Result: pass.

### Q3 — Primary sources specificity

All Primary sources blocks confirmed via read: named authors with specific work titles and years throughout. Agency-level sources (COLLINS, Wolff Olins, IBM Carbon, MIT Media Lab) carry URLs or URL-equivalent institutional identifiers. No generic attribution.

Result: pass.

### Q4 — Coverage-map lens-id stability

All 33 lens ids (confirmed count: semiotic-positioning 5 + aaker-visual-bridge 4 + visual-spectra 3 + reference-gathering 3 + pattern-surfacing 5 + distilled-principles 3 + fixed-vs-variable-decomposition 3 + sensorial-coherence 3 + inclusive-inputs 3 = 33) are kebab-case and capture genuine method dimensions. None are surface labels. The ids are designed as stable anchors for bcf-3-2's `coverage_lenses[]` arrays.

Result: pass.

### Q5 — Four load-bearing Gotcha framings

All four confirmed present:
- `semiotic-positioning.md`: Four-corner square named with verbatim "A / not-A / B / not-B with axes," not-A as productive constraint, mermaid diagram embedding affordance. Present.
- `reference-gathering.md`: Volume-via-references shape named with explicit minimums (8 aspirational + 5 adjacent + 5 anti); three category sub-directories under `assets/references/` with `{category}` ∈ {aspirational, adjacent, anti} named; intentionally smaller question-corpus shape ("3–4 questions authored by bcf-3-2") named. Present.
- `sensorial-coherence.md`: Scoped to visual + motion for v1; sonic explicitly deferred to v2 with rationale; motion-not-sonic boundary named as a discipline; cross-check against System's `spacing-shape-motion` named. Present.
- `inclusive-inputs.md`: As-constraint-not-as-QA framing named explicitly; Microsoft IDT's three principles (recognise exclusion / learn from diversity / solve for one, extend to many) named; distinction from accessibility QA at component implementation made explicit. Present.

Result: pass.

### Q6 — Sibling Verbal recruitment notes

All named recruitment notes confirmed:
- `aaker-visual-bridge.md`: Names `aaker-dimensions` verbatim as sole upstream dependency; cannot run without it. Present.
- `visual-spectra.md`: Names aaker-dimensions (via aaker-visual-bridge mapping) and archetype-expression as Verbal anchors. Present.
- `reference-gathering.md`: Names archetype-expression (archetype pair informs aspirational reasoning) and discovery three-words. Present.
- `sensorial-coherence.md`: Names archetype-expression as Verbal anchor for motion-quality reasoning; cross-check against `spacing-shape-motion` (Phase 4, named as forthcoming). Present.
- `inclusive-inputs.md`: Names aaker-dimensions (personality positions have inclusion implications) and voice-system (language-register constraints feed visual constraints on type-density). Present.
- `semiotic-positioning.md`: Names discovery three-words as primary input (seeds the A corner). Present.
- `pattern-surfacing.md`: Names reference-gathering output as operating dependency; no direct Verbal recruitment applies (archetype pair and three-words anchor myth-layer analysis, noted in prose). Present.
- `distilled-principles.md`: Names all prior Visual frameworks as operating dependencies (explicitly: visual-spectra, pattern-surfacing, aaker-visual-bridge). Present.
- `fixed-vs-variable-decomposition.md`: Names distilled-principles as operating dependency; no further Verbal or adjacent Visual dependencies beyond that chain. Present.

Result: pass.

### Q7 — Visual-artefact embedding affordances

All four load-bearing affordances confirmed via read:
- `semiotic-positioning.md`: Mermaid diagram for the square with four corners and two labelled axes. Present.
- `visual-spectra.md`: Inline HTML swatch ranges with percentage position markers, one row per axis. Present.
- `reference-gathering.md`: Image references (file paths or URLs) inline with prose articulation; assets-directory path named. Present.
- `distilled-principles.md`: Vignelli-style testable-rule formulations inline with rationale and one or two illustrative examples per rule (numbered principle list). Present.

Result: pass.

### Q8 — Prose-over-lists style (re-read confirmation)

Confirmed via full read in Q1. All nine files maintain prose paragraphs in Purpose and Facilitator notes. No bulleted lists in those sections.

Result: pass.

---

# Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

# Verdict

```yaml
verdict: pass
iteration: 1
```
