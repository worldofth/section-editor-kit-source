# Evaluator Result: bcf-4-1

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback
feedback:
  - issue: "colour-system Coverage map has three lenses, not four — role-override rationale is folded into seed-and-roles rather than being its own lens"
    why: >
      The Q4 evaluator instruction specifies that colour-system's Coverage map lenses should match
      the four decision surfaces named in the Anchor Facts and in the Facilitator notes paragraph:
      (1) seed + brand-relevance, (2) role-override rationale, (3) expression-axis settings,
      (4) WCAG pairing assertions. The Facilitator notes paragraph correctly names all four
      ("the session's productive focus is on the four decision surfaces: seed colour and its
      brand-relevance rationale, role-override rationale...expression-axis settings...WCAG pairing
      assertions") but the Coverage map only carries three lenses: `seed-and-roles`,
      `expression-axes`, `wcag-pairings`. Role-override rationale is folded into `seed-and-roles`
      as "override annotations" rather than assigned its own stable lens id.
      bcf-4-2 will key its `coverage_lenses[]` arrays against the lens ids in this Coverage map;
      with role-override folded into `seed-and-roles`, the question for role-override rationale
      will be assigned to `seed-and-roles` — conflating two distinct decision surfaces that the
      Facilitator notes explicitly enumerate as separate. The cross-source-schema-parity discipline
      (weight 5) expects lens ids to capture genuine method dimensions at the granularity the
      Facilitator notes describe; a three-lens Coverage map that names four surfaces in the notes
      paragraph creates a parity mismatch between the two sections of the same file.
    suggestion: >
      Split `seed-and-roles` into two lenses: `seed-and-brand-relevance` (covering the seed
      colour selection and its Aaker-dimension anchor, the brand-relevance rationale, and the
      algorithmically-derived role vocabulary in light and dark schemes) and `role-override-rationale`
      (covering the cases where derived roles conflict with brand direction, the rationale for each
      override, and the override annotations per role). The Coverage map would then carry four
      lenses matching the four decision surfaces: `seed-and-brand-relevance`, `role-override-rationale`,
      `expression-axes`, `wcag-pairings`. The Facilitator notes paragraph needs no change — it
      already correctly names all four surfaces.
    files:
      - ".frameworks/brand/templates/frameworks/colour-system.md"

# Verdict
verdict: iterate
iteration: 1
```

## Phase Results Summary

### Phase S — Structural Verification

| Check | Result | Notes |
|-------|--------|-------|
| S1 — File presence | Pass | All 6 files present |
| S2 — File length | Pass | 23–24 lines per file; above the 15-line finding threshold; within Visual-category precedent range (22–25 lines for bcf-3-1) |
| S3 — H1 per file | Pass | 6 H1s, one per file, Title Case |
| S4 — Four-H2 spine | Pass | 24 H2s total, 4 per file, correct order |
| S5 — Section presence sweep | Pass | 6 hits each for Purpose, Coverage map, Facilitator notes, Primary sources |
| S6 — Token-architecture runs-first | Pass | "naming grammar", "tier model", "lifecycle" all present; "runs first within System" + "orchestrator's default ordering" present |
| S7 — Colour-system Material-3 + shorter corpus | Pass | "Material 3", "algorithmic", "role", "seed" all present; "~4 questions" present |
| S8 — Spacing-shape-motion three-lens split | Pass | All three lens-id slugs verbatim: spacing-scale, shape-radius, motion-easing-and-duration |
| S9 — Components-and-rules brandWeight + session-close | Pass | "brandWeight", "substrate", "functional", "expressive" all present; "session-close" and "from prior outputs" present |
| S10 — Form-fill bias sweep | Pass | At least one hit per file (6 minimum); confirmed across all six Facilitator notes paragraphs |
| S11 — Framework-id slug match | Pass | All 6 slugs confirmed in system.md Default ordering paragraph |
| S12 — Primary-sources citation density | Pass | 3 citations per file, all specific author + work + year or named system with URL; zero generic-attribution hits |
| S13 — Embedding affordance sweep | Pass | All six files name at least one embedding affordance keyword (table, swatch, matrix, inline, SVG) |
| S14 — Predecessor artefact existence | Pass | All 7 predecessor files confirmed present |
| S15 — Scope containment | Pass | git status shows only 6 new framework files plus task-folder bookkeeping; zero modifications to any of the 18 prior Verbal/Visual framework definitions; git diff --stat of all 18 prior definitions returns empty |

### Phase P — Pattern-Parity

| Check | Result | Notes |
|-------|--------|-------|
| P1 — H1+H2 spine parity | Pass | Identical heading structure to discovery references (ikigai.md, aaker-dimensions.md, distilled-principles.md): H1 + Purpose + Coverage map + Facilitator notes + Primary sources in correct order |
| P2 — File length parity | Pass | 23–24 lines; within bcf-3-1 Visual precedent range (22–25 lines); all above the 15-line finding threshold; below 90-line scope-drift threshold |
| P3 — Prose-over-lists style | Pass | Purpose and Facilitator notes paragraphs are prose in all six files; no bulleted lists inside those sections |
| P4 — Coverage map bullet shape | Pass | All 18 lens entries use `- \`{lens-id}\` — {description}` shape with backtick-quoted lens ids and em-dash separators |

### Phase Po — Skipped

Skipped with documented rationale: deliverable is praxis-style framework content authored AT this project FOR this project's brand framework workflow. Approximately the twenty-fifth consecutive instance of the default-skip (nine audit-route + eight discovery-framework-v2 + bcf-1-1 / bcf-1-2 / bcf-1-3 / bcf-2-1 / bcf-2-2 / bcf-3-1 / bcf-3-2 = 24 prior + this task as 25). No portability grep is run.

### Phase Q — Qualitative Review

| Item | Result | Notes |
|------|--------|-------|
| Q2 — Purpose paragraph intellectual lineage | Pass | All six frameworks name correct primary authors and works; runs-first, algorithmic-generation, three-lens, session-close-generation framings all correctly represented |
| Q3 — Primary sources specificity | Pass | All citations name specific authors + works + years (or named design-system corpus with URL); re-read confirms S12 finding |
| Q4 — Coverage map lens ids | Finding (Medium) | colour-system has 3 lenses but the Facilitator notes names 4 decision surfaces; role-override rationale folded into seed-and-roles — see feedback |
| Q5 — Four Gotcha framings | Pass | All four Gotchas confirmed in Facilitator notes: token-architecture runs-first named explicitly; colour-system Material 3 + four decision surfaces + ~4 questions named; spacing-shape-motion three-lens independence + Atlassian/Polaris cluster-vs-layout named; components-and-rules brandWeight vocabulary + do/don't JSON + session-close generation + ~3–4 questions named |
| Q6 — Form-fill bias in all Facilitator notes | Pass | Named in all six Facilitator notes paragraphs; re-read confirms S10 |
| Q7 — Sibling recruitment notes | Pass | All per-framework recruitment notes present and correct: colour-system → aaker-visual-bridge + distilled-principles; typography-system → voice-system + visual-spectra; spacing-shape-motion → distilled-principles + sensorial-coherence; imagery-iconography → reference-gathering + aaker-visual-bridge; components-and-rules → do-dont-pairs + distilled-principles + fixed-vs-variable-decomposition; token-architecture correctly names implicit consumption only (no session-time recruitment) |
| Q8 — Embedding affordances per framework | Pass | All six Facilitator notes paragraphs name the correct embedding affordances: token-architecture → naming-grammar + tier-model + lifecycle tables; colour-system → HTML swatches + WCAG pairing matrix + expression-axis swatches; typography-system → inline type-sample HTML + modular-scale table + weights table; spacing-shape-motion → spacing-scale table + radius-scale table with swatches + motion matrix; imagery-iconography → image-reference layouts + icon SVG grid; components-and-rules → brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables |
| Q9 — Prose-over-lists style | Pass | Re-read confirms P3; no bulleted lists in Purpose or Facilitator notes sections |

### Finding Classification

One Medium finding: `colour-system.md` Coverage map carries three lenses where four are required to match the four decision surfaces named in the Facilitator notes paragraph and the Anchor Facts. The role-override rationale surface is folded into `seed-and-roles` rather than assigned its own stable lens id. This creates a parity mismatch between the Coverage map (the authoritative contract for bcf-4-2's `coverage_lenses[]` arrays) and the Facilitator notes paragraph.

No Critical findings. No Low findings. Iteration 1.
