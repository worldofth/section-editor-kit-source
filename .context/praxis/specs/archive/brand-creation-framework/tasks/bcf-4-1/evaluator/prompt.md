# Evaluator Prompt — bcf-4-1: Author 6 System framework definition files

You are an evaluator for a markdown-only task. The deliverable is six new files at `.frameworks/brand/templates/frameworks/{slug}.md` for the six System framework ids. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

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

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The six new deliverables under `.frameworks/brand/templates/frameworks/` (the six System slugs — `token-architecture`, `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules`).
5. The canonical pattern sources for Phase P (Pattern-Parity):
   - `.frameworks/discovery/templates/frameworks/ikigai.md`
   - `.frameworks/discovery/templates/frameworks/storybrand.md`
   - `.frameworks/discovery/templates/frameworks/three-word-brief.md`
   - At least three of the eighteen prior brand framework definitions (suggested: `.frameworks/brand/templates/frameworks/aaker-dimensions.md`, `aaker-visual-bridge.md`, `distilled-principles.md`) as nearest-neighbour brand-shape precedent.
6. The predecessor reference: `.frameworks/brand/templates/categories/system.md` — its Default ordering paragraph is the canonical framework-id sequence.
7. The static context at `tasks/bcf-4-1/generator/context-references.md` — Surface 2 carries the verbatim Anchor Facts (System-6 enumeration, four Gotchas verbatim, structured-form-fill cue, embedding affordances, sibling recruitment, citation pins) the generator was asked to apply.
8. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (System 6). Use `rg`-scoped reads if the file exceeds the token limit (`rg -n -B0 -A40 'System \(6\)' .context/praxis/specs/brand-creation-framework/spec.md`).
9. The research summary at `.context/praxis/research/brand-creation-framework/research-summary.md` — design-system section for primary-source citation correctness.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

All six new files must exist. A missing file is a Critical finding (the init route's framework registry references the missing slug; the brand-framework runner will fail to load the missing definition at runtime).

### S2 — File length

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Each file should be roughly 25 to 70 lines (System definitions may run slightly longer than the Verbal precedent due to the per-framework Gotcha framing + embedding affordances + sibling recruitment + structured-form-fill cue landing in the Facilitator notes paragraph; `components-and-rules` may sit at the upper end due to the brandWeight vocabulary discussion). Files exceeding 90 lines are findings (scope drift); files under 15 lines are findings (under-specified Purpose or Facilitator notes).

### S3 — H1 per file

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Each file must have exactly one H1, in Title Case, naming the framework. Total expected hits across the six files: 6 (one per file).

### S4 — Four-H2 spine per file

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Each file must have exactly four H2 sections, in order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`. Missing, renamed, reordered, or extra H2 sections are findings. Total expected hits across six files: 24.

### S5 — Per-section presence sweep (verbatim grep — absence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -F '## Purpose' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
cd /data/projects/wp-component-editor/ && rg -F '## Coverage map' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
cd /data/projects/wp-component-editor/ && rg -F '## Facilitator notes' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
cd /data/projects/wp-component-editor/ && rg -F '## Primary sources' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Each grep must return exactly 6 hits (one per file). Fewer hits indicates a missing section in the named file(s) — Critical finding.

### S6 — Token-architecture runs-first framing (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F -e 'naming grammar' -e 'tier model' -e 'lifecycle' .frameworks/brand/templates/frameworks/token-architecture.md
cd /data/projects/wp-component-editor/ && rg -F -e 'runs first' -e 'first within' -e 'first in' -e 'ordering' .frameworks/brand/templates/frameworks/token-architecture.md
```

First grep: at least one hit each for "naming grammar", "tier model", "lifecycle" (the three substrate dimensions Curtis EightShapes + W3C DTCG v1 establish). Second grep: at least one hit for a phrase naming the runs-first-within-System discipline (e.g., "runs first within System", "first in the System category", "orchestrator's default-ordering surfaces token-architecture first"). Missing either the three substrate dimensions or the runs-first framing is a Critical finding — the framework's load-bearing position in the System category is undefined.

The semantic of these greps is **verbatim grep auditability — absence is a finding**.

### S7 — Colour-system Material-3-algorithmic + shorter-corpus framing (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F -e 'Material 3' -e 'algorithmic' -e 'role' -e 'seed' .frameworks/brand/templates/frameworks/colour-system.md
```

At least one hit each for "Material 3", "algorithmic" (or equivalent referring to derivation/generation from seed), "role" (referring to the ~26 Material 3 roles or role-overrides), and "seed" (referring to the seed colour). The Facilitator notes paragraph must name the algorithmic-generation-from-seed discipline. Missing any is a Critical finding.

Also verify the shorter-corpus framing is named:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'shorter' -e 'smaller' -e '~4' -e 'four' -e 'fewer' .frameworks/brand/templates/frameworks/colour-system.md
```

At least one hit naming the shorter-corpus shape (bcf-4-2 will author ~4 questions, not 5–8 like standard frameworks). The phrasing can adapt; the cue must be present.

### S8 — Spacing-shape-motion three-lens split (verbatim grep — load-bearing, Critical)

```
cd /data/projects/wp-component-editor/ && rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
```

All three lens-id slugs must appear in the file. Missing any of the three is a **Critical** finding — the three-lens split is the framework's load-bearing structural shape, and bcf-4-2 will distribute its questions across the three lenses; drift here breaks the cross-source schema parity for this framework.

The semantic of this grep is **verbatim grep auditability — absence of any of the three lens-id slugs is a Critical finding**.

### S9 — Components-and-rules brandWeight + session-close-generation framing (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F -e 'brandWeight' -e 'substrate' -e 'functional' -e 'expressive' .frameworks/brand/templates/frameworks/components-and-rules.md
```

All four strings expected (the brandWeight vocabulary plus its three tag values: `substrate`, `functional`, `expressive`). Missing any is a Critical finding (the brandWeight tagging is the framework's distinguishing structural feature).

Also verify the session-close-generation framing is named:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'session-close' -e 'session close' -e 'generated at session' -e 'bulk' -e 'from prior' .frameworks/brand/templates/frameworks/components-and-rules.md
```

At least one hit naming the bulk-generated-at-session-close framing (the deliverable is largely generated at session-close from prior Verbal + Visual + System outputs, not authored question-by-question; bcf-4-2 will author a structurally smaller corpus, ~3–4 questions). The phrasing can adapt; the cue must be present. Missing is a Medium finding.

### S10 — Structured-form-fill bias mention sweep (load-bearing — category-wide cue)

```
cd /data/projects/wp-component-editor/ && rg -F -e 'form-fill' -e 'form fill' -e 'structured workshop' -e 'fill in' -e 'capture' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

At least one hit per file (six minimum across the combined output). The form-fill bias cue should be named in every System framework definition's Facilitator notes paragraph — the System workshops are closer to structured token-decision capture than open exploration. Missing the cue in any file is a Medium finding (the structured-form-fill bias is the category-wide cue the runner relies on for facilitation tone).

### S11 — Framework-id slug match (load-bearing reverse-reference check)

The six new file slugs must match the six framework ids named in the System category template's Default ordering paragraph. Run a paired grep — for each slug, confirm it appears in the predecessor file:

```
cd /data/projects/wp-component-editor/ && rg -F 'token-architecture' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'colour-system' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'typography-system' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'spacing-shape-motion' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'imagery-iconography' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'components-and-rules' .frameworks/brand/templates/categories/system.md
```

Each grep must return at least one hit in the predecessor. A deliverable slug that has no matching id in the predecessor's Default ordering is a Critical finding (the orchestrator's category-driven framework lookup will not find the deliverable at runtime).

### S12 — Primary-sources citation density (verbatim grep)

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Primary sources' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Re-read each Primary sources block. Each must carry at least two `- ` bullet entries. Each entry must name at least one specific author (full name) and one specific work title plus year, or (for sources that are agency / corpus-level practice rather than single-author works — e.g., Material Design 3, IBM Carbon, Atlassian Design System, Shopify Polaris, W3C DTCG, shadcn registry, Zeroheight) at least two named sources with URLs.

Anti-pattern grep — generic attribution is a Medium finding:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various design-system practitioners' -e 'various practitioners' -e 'various design strategists' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Zero hits expected. Any hit is a Medium finding.

### S13 — Visual-artefact-embedding mention sweep in Facilitator notes

The Facilitator notes paragraph for each framework should name the visual-artefact embedding affordances appropriate to the framework's session-close artefacts (per the briefing's Surface 2 embedding-affordances enumeration; System category embeds heavily, with table-shape emphasis). Spot-check via targeted greps:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'table' -e 'swatch' -e 'matrix' -e 'inline' -e 'sample' -e 'SVG' -e 'mermaid' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Expect hits from all six frameworks — the System category's embedding-heavy nature means at least one embedding affordance keyword should appear in each Facilitator notes paragraph (token-architecture naming-grammar tables; colour-system HTML swatches + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing-scale + radius + motion matrices; imagery-iconography image-reference layouts + icon SVG grid; components-and-rules brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables). Total absence of embedding-affordance mentions across all six files is a Medium finding (the System-category embedding affordance is the category's defining tactile feature).

### S14 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/system.md .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/distilled-principles.md
```

All seven reference files must exist (predecessor + three discovery references + three Verbal/Visual precedents). Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S15 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/naming.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/archetype-expression.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/terminology-bank.md .frameworks/brand/templates/frameworks/do-dont-pairs.md .frameworks/brand/templates/frameworks/messaging-hierarchy.md .frameworks/brand/templates/frameworks/ai-voice.md .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

The only modified/new files must be:

- The six declared System deliverable files (all new).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-4-1.

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Modifications to the eighteen prior brand framework definitions (bcf-2-1 nine Verbal + bcf-3-1 nine Visual deliverables) must NOT appear — the `git diff --stat` of any Verbal or Visual slug file is a Critical finding. Modifications to existing files in `.frameworks/brand/templates/categories/`, `.frameworks/brand/routes/`, or `.frameworks/brand/templates/questions/` are findings.

---

## Phase P — Pattern-Parity

The six System framework definitions mirror discovery's framework-definition shape and the eighteen prior brand framework definitions (bcf-2-1's nine Verbal + bcf-3-1's nine Visual). Confirm shape parity against both sets of references.

### P1 — H1 + H2 spine parity

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/frameworks/ikigai.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/aaker-dimensions.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/distilled-principles.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Each System framework definition should have the same heading shape as discovery's references and the eighteen prior brand definitions: one H1, four H2s in order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`). Any deviation is a finding.

### P2 — File length parity

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
```

Discovery's framework definitions range from about 25 to 30 lines; bcf-2-1's Verbal definitions landed at 24–26 lines; bcf-3-1's Visual definitions landed at 22–25 lines. System definitions may run slightly longer due to the per-framework Gotcha framing + embedding affordances + sibling recruitment + structured-form-fill cue in the Facilitator notes paragraph, but a System file at 90+ lines is a finding (scope drift); under 15 lines is a finding (under-specified). `components-and-rules` may sit at the upper end of the range due to the brandWeight vocabulary discussion.

### P3 — Prose-over-lists style inside Purpose and Facilitator notes

Spot-check each System framework's Purpose and Facilitator notes sections. Each is prose paragraphs, not bulleted lists. The Coverage map and Primary sources sections are intrinsically enumerable — bulleted lists are correct there. A bulleted list inside Purpose or Facilitator notes is a Pattern-Parity finding.

### P4 — Coverage-map bullet shape

Discovery's Coverage map entries use the shape `` - `{lens-id}` — {description} `` (backtick-quoted lens id, em-dash separator). bcf-2-1 and bcf-3-1's definitions followed the same shape. Spot-check System's Coverage map entries follow the same shape. Variant separators (`:`, ` - `, double-dashes) or non-quoted lens ids are Low findings.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (six System framework-definition reference files under `.frameworks/brand/templates/frameworks/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-fifth consecutive instance (nine across audit-route + eight across discovery-framework-v2 + bcf-1-1 / bcf-1-2 / bcf-1-3 / bcf-2-1 / bcf-2-2 / bcf-3-1 / bcf-3-2 = 24 prior + this task as 25).

**What the deliverable is.** Six small markdown reference files (one per System workshop framework — token-architecture, colour-system, typography-system, spacing-shape-motion, imagery-iconography, components-and-rules). Each carries an H1 plus four H2 sections (Purpose, Coverage map, Facilitator notes, Primary sources). The files mirror discovery's framework-definition shape, bcf-2-1's Verbal-framework-definition shape, and bcf-3-1's Visual-framework-definition shape exactly.

**Why project-bound is the correct framing.** The framework definitions carry brand-specific framework ids and category context (system). The file paths name `.frameworks/brand/templates/frameworks/`. These are this project's brand-framework identifiers, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in framework-definition prose (the definitions cite external authors and works, not project-internal infrastructure).

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all six deliverables end-to-end. Confirm each makes sense as a self-contained framework-definition file.

2. Confirm the Purpose paragraph for each framework accurately names the framework's role in the System category and the intellectual lineage:
   - `token-architecture` — Curtis EightShapes naming grammar (namespace.category.concept.property.variant.scale) + tier model + lifecycle + DTCG v1 alignment; runs first within System.
   - `colour-system` — Material 3 algorithmic role generation from seed (~26 roles) + light/dark schemes + WCAG pairings + IBM Carbon expression axes.
   - `typography-system` — pairings with rationale + modular scale + weights + line-heights + letter-spacing + hierarchy rules; classical typographic discipline + modular-scale practice.
   - `spacing-shape-motion` — three-lens combined framework: spacing-scale (Atlassian/Polaris cluster-vs-layout), shape-radius, motion-easing-and-duration.
   - `imagery-iconography` — photographic/illustration style + tone + treatment + anti-direction; icon stroke style + grid; Brad Frost atomic-design + agency practice.
   - `components-and-rules` — atomic vocabulary + per-component metadata (`brandWeight: substrate | functional | expressive`) + do/don't structured JSON; largest structured-data deliverable; bulk generated at session-close from prior outputs.

   Misframing (e.g., token-architecture described without the runs-first discipline; colour-system described as authored-by-question rather than algorithmically-generated-from-seed; spacing-shape-motion described as a single-lens framework rather than three-lens; components-and-rules described as authored-by-question rather than bulk-generated-at-session-close) is a Medium finding.

3. Confirm each Primary sources block cites at least one specific author + work + year (or named sources with URLs for design-system corpora — Material Design 3, IBM Carbon, Atlassian, Polaris, W3C DTCG, shadcn, Zeroheight). Generic attribution is a Medium finding (also covered structurally by S12's anti-pattern grep; this is a re-read confirmation).

4. Confirm the Coverage map lens ids are kebab-case and stable. They form the contract bcf-4-2 will index against; instability here forces a Layer 2 override downstream. The lens ids should capture genuine method dimensions:
   - `token-architecture`: lenses around naming-grammar, tier-model, lifecycle as separate dimensions.
   - `colour-system`: lenses around seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions (matching the four decision surfaces).
   - `typography-system`: lenses around pairing-rationale, modular-scale, weights, line-heights, hierarchy rules.
   - `spacing-shape-motion`: **EXACTLY three lenses split as `spacing-scale`, `shape-radius`, `motion-easing-and-duration`** (the load-bearing Gotcha; verified structurally at S8 — re-read confirmation here).
   - `imagery-iconography`: lenses around photographic/illustration style, tone/treatment, anti-direction, icon stroke style + grid.
   - `components-and-rules`: lenses around atomic vocabulary, brandWeight tagging, do/don't rules.

5. Confirm the four load-bearing Gotcha framings landed in the corresponding Facilitator notes paragraphs:
   - `token-architecture.md` Facilitator notes names the runs-first-within-System discipline (downstream System frameworks' tokens conform to this framework's naming grammar + tier model + lifecycle).
   - `colour-system.md` Facilitator notes names the Material 3 algorithmic role generation from seed, the four decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions), and the shorter-corpus framing (bcf-4-2 will author ~4 questions).
   - `spacing-shape-motion.md` Facilitator notes names that the three lenses are independent surfaces (not every session touches all three) and names the Atlassian/Polaris cluster-vs-layout discipline for the spacing-scale lens.
   - `components-and-rules.md` Facilitator notes names the brandWeight tagging vocabulary (`substrate` / `functional` / `expressive`), the do/don't structured-JSON shape, the session-close generation discipline (bulk generated from prior outputs), and the smaller-corpus framing (bcf-4-2 will author ~3–4 questions).

   Missing any of the four canonical framings is a Critical finding (the framework's load-bearing structural shape is incomplete).

6. Confirm the structured-form-fill bias cue lands in every Facilitator notes paragraph (covered structurally by S10; re-read confirmation). Each of the six System framework definitions' Facilitator notes paragraphs names the form-fill bias as the category-wide cue — the workshop is closer to capturing token-decision values + rationale than open exploration. Missing the cue in any file is a Medium finding.

7. Confirm the per-framework sibling Verbal + Visual recruitment notes landed in the Facilitator notes paragraphs:
   - `token-architecture.md` does not recruit specific upstream frameworks at session-time (it establishes the substrate), but consumes the discovery framework's three-words and brand-architecture context implicitly.
   - `colour-system.md` names that it recruits `aaker-visual-bridge` and `distilled-principles`.
   - `typography-system.md` names that it recruits `voice-system` and `visual-spectra`.
   - `spacing-shape-motion.md` names that it recruits `distilled-principles` and cross-checks against `sensorial-coherence`.
   - `imagery-iconography.md` names that it recruits `reference-gathering` and `aaker-visual-bridge`.
   - `components-and-rules.md` names that it recruits `do-dont-pairs`, `distilled-principles`, and `fixed-vs-variable-decomposition`.

   Missing recruitment notes are Medium findings.

8. Confirm the visual-artefact embedding affordances are named per framework's Facilitator notes (covered structurally by S13; re-read confirmation):
   - `token-architecture.md` names inline naming-grammar / tier-model / lifecycle tables.
   - `colour-system.md` names inline HTML swatches for the ~26 roles + WCAG pairing matrix.
   - `typography-system.md` names inline type-sample HTML + modular-scale table.
   - `spacing-shape-motion.md` names spacing-scale + radius + motion duration/easing matrices.
   - `imagery-iconography.md` names image-reference layouts + icon SVG grid.
   - `components-and-rules.md` names brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables.

   Missing or wrong embedding affordance per framework is a Medium finding.

9. Confirm the prose-over-lists style holds inside each framework's Purpose and Facilitator notes paragraphs (covered structurally by P3; re-read confirmation).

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

- Do not modify source code, project files, or the deliverables you are evaluating. The eighteen prior brand framework definitions (bcf-2-1 nine Verbal + bcf-3-1 nine Visual deliverables) must remain untouched.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
