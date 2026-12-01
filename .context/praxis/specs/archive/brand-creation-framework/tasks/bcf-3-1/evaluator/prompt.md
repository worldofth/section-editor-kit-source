# Evaluator Prompt — bcf-3-1: Author 9 Visual framework definition files

You are an evaluator for a markdown-only task. The deliverable is nine new files at `.frameworks/brand/templates/frameworks/{slug}.md` for the nine Visual framework ids. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-style framework content authored AT this project FOR this project's brand framework workflow); Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

> **Lens-id verbatim greps (Phase 2 review prompt-evolution recommendation 4)**: verbatim greps for kebab-case ids check presence (≥1 hit), NOT uniqueness. Lens ids may appear inline in Facilitator notes prose alongside their Coverage map bullet entries, so 1–2 hits per lens is the expected range. Multi-hit returns are not findings; only zero-hit returns are.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The nine new deliverables under `.frameworks/brand/templates/frameworks/` (the nine Visual slugs — `semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`).
5. The canonical pattern sources for Phase P (Pattern-Parity):
   - `.frameworks/discovery/templates/frameworks/ikigai.md`
   - `.frameworks/discovery/templates/frameworks/storybrand.md`
   - `.frameworks/discovery/templates/frameworks/three-word-brief.md`
   - At least three of bcf-2-1's nine Verbal framework definitions (suggested: `.frameworks/brand/templates/frameworks/aaker-dimensions.md`, `voice-system.md`, `ai-voice.md`) as nearest-neighbour brand-shape precedent.
6. The predecessor reference: `.frameworks/brand/templates/categories/visual.md` — its Default ordering paragraph is the canonical framework-id sequence.
7. The static context at `tasks/bcf-3-1/generator/context-references.md` — Surface 2 carries the verbatim Anchor Facts (Visual-9 enumeration, four Gotchas verbatim, embedding affordances, sibling recruitment, citation pins) the generator was asked to apply.
8. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Visual 9). Use `rg`-scoped reads if the file exceeds the token limit (`rg -n -B0 -A40 'Visual \(9\)' .context/praxis/specs/brand-creation-framework/spec.md`).
9. The research summary at `.context/praxis/research/brand-creation-framework/research-summary.md` — Visual-identity section for primary-source citation correctness.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

All nine new files must exist. A missing file is a Critical finding (the init route's framework registry references the missing slug; the brand-framework runner will fail to load the missing definition at runtime).

### S2 — File length

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Each file should be roughly 25 to 60 lines (Visual definitions may run slightly longer than the Verbal precedent due to the per-framework Gotcha framing + embedding affordances + sibling recruitment landing in the Facilitator notes paragraph). Files exceeding 80 lines are findings (scope drift); files under 15 lines are findings (under-specified Purpose or Facilitator notes).

### S3 — H1 per file

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Each file must have exactly one H1, in Title Case, naming the framework. Total expected hits across the nine files: 9 (one per file).

### S4 — Four-H2 spine per file

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Each file must have exactly four H2 sections, in order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`. Missing, renamed, reordered, or extra H2 sections are findings. Total expected hits across nine files: 36.

### S5 — Per-section presence sweep (verbatim grep — absence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -F '## Purpose' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -F '## Coverage map' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -F '## Facilitator notes' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -F '## Primary sources' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Each grep must return exactly 9 hits (one per file). Fewer hits indicates a missing section in the named file(s) — Critical finding.

### S6 — Semiotic-positioning four-corner square mention (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F 'A / not-A / B / not-B' .frameworks/brand/templates/frameworks/semiotic-positioning.md
```

At least one hit in `semiotic-positioning.md`. Missing is a Critical finding — the four-corner square framing is the framework's load-bearing structural shape, and bcf-3-2 will author a question for the square-articulation lens that prompts the user to articulate the 4 corners; if the framework definition does not name the four-corner shape, the corpus's question has no anchoring source.

The semantic of this grep is **verbatim grep auditability — absence is a finding**.

### S7 — Sensorial-coherence digital-only-scope framing (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F 'motion' .frameworks/brand/templates/frameworks/sensorial-coherence.md
cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/frameworks/sensorial-coherence.md
```

Both greps return at least one hit in `sensorial-coherence.md`. The Facilitator notes paragraph must name motion (in-scope; cross-checks against System's `spacing-shape-motion`) and sonic (out-of-scope v1; deferred to v2) explicitly. Missing either is a Medium finding — the digital-only scope must be explicit, not implicit.

### S8 — Inclusive-inputs as-constraint-not-QA framing (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F 'constraint' .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

At least one hit in `inclusive-inputs.md`. The Facilitator notes paragraph must name the as-constraint-not-as-QA framing explicitly. Missing is a Medium finding — the constraint framing is the framework's load-bearing distinction from accessibility QA.

Also verify the Facilitator notes paragraph distinguishes the framework from accessibility QA:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'accessibility' -e 'QA' .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

At least one mention of either "accessibility" or "QA" is expected (the framework names the distinction explicitly). Total absence of both is a Medium finding (the distinction is not named).

### S9 — Reference-gathering volume-via-references framing

Re-read `reference-gathering.md`'s Facilitator notes paragraph. The paragraph must name:

- The volume shape (minimum 8 aspirational + 5 adjacent + 5 anti-references; volume lives in the reference inventory, not in the question corpus)
- The assets-directory destination (`.context/brand/subjects/{subject-id}/assets/references/{category}/` with the three category sub-directories)
- The intentional smaller question-corpus shape (bcf-3-2 will author 3–4 questions for this framework — the question-corpus stays small)

Spot-check via grep:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'aspirational' -e 'adjacent' -e 'anti' .frameworks/brand/templates/frameworks/reference-gathering.md
cd /data/projects/wp-component-editor/ && rg -F 'assets/references' .frameworks/brand/templates/frameworks/reference-gathering.md
```

The first grep returns at least one hit per category (three category names mentioned); the second grep returns at least one hit naming the assets directory. Missing any of the three category names or the assets-path mention is a Medium finding.

### S10 — Framework-id slug match (load-bearing reverse-reference check)

The nine new file slugs must match the nine framework ids named in the Visual category template's Default ordering paragraph. Run a paired grep — for each slug, confirm it appears in the predecessor file:

```
cd /data/projects/wp-component-editor/ && rg -F 'semiotic-positioning' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-visual-bridge' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'visual-spectra' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'reference-gathering' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'pattern-surfacing' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'distilled-principles' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'sensorial-coherence' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'inclusive-inputs' .frameworks/brand/templates/categories/visual.md
```

Each grep must return at least one hit in the predecessor. A deliverable slug that has no matching id in the predecessor's Default ordering is a Critical finding (the orchestrator's category-driven framework lookup will not find the deliverable at runtime).

### S11 — Visual-artefact-embedding mention sweep in Facilitator notes

The Facilitator notes paragraph for each framework should name the visual-artefact embedding affordances appropriate to the framework's session-close artefacts (per the briefing's Surface 2 embedding-affordances enumeration). Spot-check via targeted greps:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'mermaid' -e 'HTML swatch' -e 'SVG' -e 'image references' -e 'image refs' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Expect hits from at least the four frameworks whose embedding affordances are load-bearing (semiotic-positioning mermaid, visual-spectra HTML swatches, reference-gathering image references, distilled-principles examples). Total absence of embedding-affordance mentions across all nine files is a Medium finding (the Visual-category embedding affordance is the category's defining feature).

### S12 — Primary-sources citation density (verbatim grep)

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Primary sources' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Re-read each Primary sources block. Each must carry at least two `- ` bullet entries. Each entry must name at least one specific author (full name) and one specific work title plus year, or (for sources that are agency / corpus-level practice rather than single-author works) at least two named sources with URLs.

Anti-pattern grep — generic attribution is a Medium finding:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various visual strategists' -e 'various brand strategists' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Zero hits expected. Any hit is a Medium finding.

### S13 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/visual.md .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/ai-voice.md
```

All seven reference files must exist (predecessor + three discovery references + three Verbal precedents). Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S14 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/naming.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/archetype-expression.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/terminology-bank.md .frameworks/brand/templates/frameworks/do-dont-pairs.md .frameworks/brand/templates/frameworks/messaging-hierarchy.md .frameworks/brand/templates/frameworks/ai-voice.md
```

The only modified/new files must be:

- The nine declared Visual deliverable files (all new).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-3-1.

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Modifications to the nine Verbal framework definitions (Phase 2 bcf-2-1 deliverables) must NOT appear — the `git diff --stat` of any verbal-slug file is a Critical finding. Modifications to existing files in `.frameworks/brand/templates/categories/`, `.frameworks/brand/routes/`, or `.frameworks/brand/templates/questions/` are findings.

---

## Phase P — Pattern-Parity

The nine Visual framework definitions mirror discovery's framework-definition shape and bcf-2-1's nine Verbal framework definitions. Confirm shape parity against both sets of references.

### P1 — H1 + H2 spine parity

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/frameworks/ikigai.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/aaker-dimensions.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Each Visual framework definition should have the same heading shape as discovery's references and bcf-2-1's Verbal definitions: one H1, four H2s in order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`). Any deviation is a finding.

### P2 — File length parity

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Discovery's framework definitions range from about 25 to 30 lines; bcf-2-1's Verbal definitions landed at 24–26 lines. Visual definitions may run slightly longer due to the per-framework Gotcha framing + embedding affordances + sibling recruitment in the Facilitator notes paragraph, but a Visual file at 80+ lines is a finding (scope drift); under 15 lines is a finding (under-specified).

### P3 — Prose-over-lists style inside Purpose and Facilitator notes

Spot-check each Visual framework's Purpose and Facilitator notes sections. Each is prose paragraphs, not bulleted lists. The Coverage map and Primary sources sections are intrinsically enumerable — bulleted lists are correct there. A bulleted list inside Purpose or Facilitator notes is a Pattern-Parity finding.

### P4 — Coverage-map bullet shape

Discovery's Coverage map entries use the shape `` - `{lens-id}` — {description} `` (backtick-quoted lens id, em-dash separator). bcf-2-1's Verbal definitions followed the same shape. Spot-check Visual's Coverage map entries follow the same shape. Variant separators (`:`, ` - `, double-dashes) or non-quoted lens ids are Low findings.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (nine Visual framework-definition reference files under `.frameworks/brand/templates/frameworks/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-third consecutive instance (nine across audit-route + eight across discovery-framework-v2 + bcf-1-1 / bcf-1-2 / bcf-1-3 / bcf-2-1 / bcf-2-2 = 22 prior + this task as 23).

**What the deliverable is.** Nine small markdown reference files (one per Visual workshop framework — semiotic-positioning, aaker-visual-bridge, visual-spectra, reference-gathering, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs). Each carries an H1 plus four H2 sections (Purpose, Coverage map, Facilitator notes, Primary sources). The files mirror discovery's framework-definition shape and bcf-2-1's Verbal-framework-definition shape exactly.

**Why project-bound is the correct framing.** The framework definitions carry brand-specific framework ids and category context (visual). The file paths name `.frameworks/brand/templates/frameworks/`. These are this project's brand-framework identifiers, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in framework-definition prose (the definitions cite external authors and works, not project-internal infrastructure). Running the grep would produce a clean result anyway, but the discipline's overhead does not pay off when the deliverable is intellectually project-internal but content-externally-anchored.

**Why running the phase anyway would be worse than skipping.** Running the grep would consume evaluator iteration budget without surfacing actionable findings.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all nine deliverables end-to-end. Confirm each makes sense as a self-contained framework-definition file.

2. Confirm the Purpose paragraph for each framework accurately names the framework's role in the Visual category and the intellectual lineage:
   - `semiotic-positioning` — Greimas/Semprini square (A / not-A / B / not-B); rigour underneath three-words.
   - `aaker-visual-bridge` — translates Aaker dimensions to visual qualities; recruits `aaker-dimensions` from Verbal.
   - `visual-spectra` — 5–7 axes with % positions; sets directional space alongside reference-gathering.
   - `reference-gathering` — aspirational + adjacent (COLLINS non-design adjacency) + anti-references; tagged by category with reasoning.
   - `pattern-surfacing` — Barthes denotation/connotation/myth as analysis grammar; aggregates AI signal across references.
   - `distilled-principles` — Vignelli-style testable rules with Logic-vs-Treatment tag per principle at close.
   - `fixed-vs-variable-decomposition` — Hübner / MIT Media Lab pattern; invariant or parameterised tagging; AI-applicability bridge.
   - `sensorial-coherence` — Spence crossmodal; visual + motion only (sonic deferred to v2).
   - `inclusive-inputs` — Microsoft IDT principles as visual-direction constraints (not bolt-on accessibility QA).

   Misframing (e.g., semiotic-positioning described without the four-corner shape; sensorial-coherence carrying sonic content; inclusive-inputs framed as accessibility QA) is a Medium finding.

3. Confirm each Primary sources block cites at least one specific author + work + year (or named sources with URLs for emerging-practice or agency-level frameworks). Generic attribution is a Medium finding (also covered structurally by S12's anti-pattern grep; this is a re-read confirmation).

4. Confirm the Coverage map lens ids are kebab-case and stable. They form the contract bcf-3-2 will index against; instability here forces a Layer 2 override downstream. The lens ids should capture genuine method dimensions (e.g., `square-articulation` for semiotic-positioning, `aspirational-collection` / `adjacent-collection` / `anti-collection` for reference-gathering or a similar category-aware shape), not surface labels.

5. Confirm the four load-bearing Gotcha framings landed in the corresponding Facilitator notes paragraphs:
   - `semiotic-positioning.md` Facilitator notes names the four-corner square shape, the not-A productive constraint, and the mermaid embedding affordance.
   - `reference-gathering.md` Facilitator notes names the volume-via-references shape, the three category sub-directories under `assets/references/`, and the intentionally smaller question-corpus shape (bcf-3-2 will author 3–4 questions).
   - `sensorial-coherence.md` Facilitator notes scopes the framework to visual + motion (sonic deferred to v2; motion cross-checks against `spacing-shape-motion`).
   - `inclusive-inputs.md` Facilitator notes names the as-constraint-not-as-QA framing explicitly, plus Microsoft IDT's three principles.

   Missing any of the four canonical framings is a Critical finding (the framework's load-bearing structural shape is incomplete).

6. Confirm the per-framework sibling-Verbal recruitment notes landed in the Facilitator notes paragraphs:
   - `aaker-visual-bridge.md` names that it recruits `aaker-dimensions` (verbatim — without bcf-2-1's `aaker-dimensions.md` outputs this framework has no input to translate).
   - `visual-spectra.md` names that it consumes `aaker-dimensions` and `archetype-expression`.
   - `reference-gathering.md` names that it recruits `archetype-expression` (the archetype pair informs aspirational reasoning).
   - `sensorial-coherence.md` names the cross-check against System's `spacing-shape-motion` (Phase 4 deliverable; named as forthcoming).
   - `inclusive-inputs.md` names that it recruits `aaker-dimensions` and `voice-system` (constraints flow back from voice register to visual direction).
   - The remaining four (`semiotic-positioning`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`) name their operating dependencies (prior Visual outputs or the discovery three-words).

   Missing recruitment notes are Medium findings.

7. Confirm the visual-artefact embedding affordances are named per framework's Facilitator notes (covered structurally by S11; re-read confirmation):
   - `semiotic-positioning.md` names mermaid diagram for the square.
   - `visual-spectra.md` names HTML swatch ranges with % position markers.
   - `reference-gathering.md` names image references with assets-directory path.
   - `distilled-principles.md` names testable-rule examples.

   Missing or wrong embedding affordance per framework is a Medium finding.

8. Confirm the prose-over-lists style holds inside each framework's Purpose and Facilitator notes paragraphs (covered structurally by P3; re-read confirmation).

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict `pass`.
- If issues are found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q; Po skipped with rationale) pass with no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, search patterns that needed refinement, working-directory prefix omissions, lens-id-prose-vs-Coverage-map-bullet hit count surprises (per the Phase 2 review prompt-evolution recommendation 4 note — lens ids may appear inline in Facilitator notes prose so 1–2 hits per lens is expected). Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating. The nine Verbal framework definitions (Phase 2 bcf-2-1 deliverables) must remain untouched.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
