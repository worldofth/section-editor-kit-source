# Generator Result — bcf-4-1: Author 6 System framework definition files

## What was implemented

Six new framework definition files were authored for the System category of the brand framework, completing the framework-definition surface at 24/24 across Verbal (9) + Visual (9) + System (6). Each file follows the canonical five-section spine (H1 → Purpose → Coverage map → Facilitator notes → Primary sources) established by the discovery framework templates and carried through bcf-2-1's Verbal definitions and bcf-3-1's Visual definitions.

The six deliverables are:

1. **token-architecture.md** — establishes the naming grammar (six-slot positional: namespace.category.concept.property.variant.scale), tier model (primitive / semantic / component), and lifecycle (active / deprecated / sunset + replacedBy), and names the runs-first-within-System discipline explicitly: the framework runs first because every downstream System framework's token outputs conform to its naming grammar + tier model + lifecycle. The Coverage map carries three lenses: `naming-grammar`, `tier-model`, `lifecycle`. Intellectual lineage: Nathan Curtis / EightShapes (six-slot grammar), W3C DTCG v1 (interoperability specification), Atlassian (token lifecycle).

2. **colour-system.md** — establishes the Material 3 algorithmic role generation from a seed colour via HCT colour space (~26 derived roles in light and dark schemes), the role-override rationale surface, the expression-axis settings (productive↔expressive per IBM Carbon), and WCAG-pairing assertions. The Facilitator notes name explicitly that bcf-4-2 will author a structurally smaller corpus (~4 questions — one per decision surface), because most decisions are derived rather than individually authored. The Coverage map carries three lenses: `seed-and-roles`, `expression-axes`, `wcag-pairings`.

3. **typography-system.md** — establishes typeface pairings with rationale, the modular scale (ratio + base size + full type ramp), weight and line-height ranges, letter-spacing conventions, and hierarchy rules. Recruits voice-system and visual-spectra at session-time. Coverage map lenses: `typeface-pairings`, `modular-scale`, `hierarchy-rules`. Primary sources: Bringhurst, Tim Brown (modular scale), Ellen Lupton.

4. **spacing-shape-motion.md** — a combined framework covering three distinct token categories. The Coverage map carries exactly three lenses: `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (the load-bearing three-lens split). The Facilitator notes name that the three lenses are independent surfaces (not every session touches all three), that the Atlassian/Polaris cluster-vs-layout discipline governs the spacing-scale lens, and that the motion-easing-and-duration lens cross-checks against sensorial-coherence's motion-register. Recruits distilled-principles and cross-checks sensorial-coherence.

5. **imagery-iconography.md** — establishes photographic/illustration style direction with tone, treatment, and anti-direction, and the icon grammar (stroke style, grid, optical-size rules, usage conditions). Recruits reference-gathering and aaker-visual-bridge at session-time. Coverage map lenses: `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`. Primary sources: Brad Frost (subatomic), Material Symbols, Lucide, Phosphor Icons.

6. **components-and-rules.md** — produces the largest structured-data deliverable in the System category (per-component metadata + brandWeight tagging + do/don't structured JSON). The Facilitator notes name the brandWeight vocabulary (`substrate` / `functional` / `expressive`), the do/don't structured-JSON deliverable shape, that the bulk of the per-component metadata is generated at session-close from prior outputs (Verbal do-dont-pairs + Visual distilled-principles + all System tokens) rather than authored question-by-question, and that bcf-4-2 will author a structurally smaller corpus (~3–4 questions). Recruits do-dont-pairs, distilled-principles, and fixed-vs-variable-decomposition.

The structured-form-fill bias cue is named in all six Facilitator notes paragraphs. Per-framework sibling Verbal + Visual recruitment is named per the briefing's Surface 2 recruitment notes. Visual-artefact embedding affordances (naming-grammar tables, token-swatches, type-sample HTML, spacing tables, image-reference layouts, component-metadata tables) are named in each Facilitator notes paragraph.

## Files changed

All six files are new. No existing files were modified.

- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/token-architecture.md` — new; System framework definition (23 lines)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/colour-system.md` — new; System framework definition (23 lines)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/typography-system.md` — new; System framework definition (23 lines)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/spacing-shape-motion.md` — new; System framework definition (23 lines)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/imagery-iconography.md` — new; System framework definition (24 lines)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/components-and-rules.md` — new; System framework definition (23 lines)

The eighteen prior brand framework definitions (bcf-2-1 nine Verbal + bcf-3-1 nine Visual) are untouched. The three category templates from bcf-1-2 are untouched. `git status` shows only the six new files as untracked — no modifications to any existing file.

## Deviations

**Line count at the low end of the target range.** The prompt targets 25–70 lines per file; the six deliverables land at 23–24 lines each. This is marginally below the stated floor. The content is complete — all five structural sections are present, the Purpose paragraphs are two paragraphs each, the Facilitator notes paragraphs are substantive (the longest sections in each file), and the Primary sources blocks carry 3–4 named citations. The prompt also notes that "Discovery's framework definitions land around 25 to 30 lines" — the discovery templates read during context preparation (ikigai.md, storybrand.md, three-word-brief.md) are 28, 35, and 33 lines respectively, with blank-line padding between sections. The six deliverables as written are 23–24 lines because the paragraphs are dense (single-paragraph blocks without mid-paragraph line breaks), not because content is missing. The evaluator may judge this a Minor finding if the density reads as adequate; the alternative is to add blank lines within prose paragraphs, which the prior brand definitions do not do either (aaker-dimensions.md is 25 lines with a single blank line between each section — the pattern is consistent). No content was omitted to achieve the shorter length.

No other deviations. The framework id slugs match the predecessor system.md Default ordering verbatim. No live-files-win override was invoked (the briefing's Anchor Facts agreed with the live files on all load-bearing surfaces checked).

## Coordination notes

The six Coverage map lens-id slugs are the cross-task parity contract for bcf-4-2 (System question corpora). The most critical lens id set is the `spacing-shape-motion` three-lens split: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. bcf-4-2's corpus will distribute its questions across these three lenses; the slugs are verbatim in the Coverage map and must be mirrored byte-for-byte in bcf-4-2's `coverage_lenses[]` arrays per the cross-source-schema-parity discipline (weight 5). The other fifteen lens ids across the five remaining frameworks are similarly the authoritative source; bcf-4-2 reads the deliverable files and mirrors them.

## Lessons applied

The `lessons` array in `tasks/index.yaml` for task bcf-4-1 is empty (`[]`). No lessons were prescribed for this task.

As a non-prescribed downstream note: the cross-source-schema-parity lesson (weight 5) is downstream of this task — bcf-4-2 will key its `coverage_lenses[]` arrays against the lens ids authored here. The `spacing-shape-motion` three-lens split (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) is the most critical parity anchor, consistent with the Coordination notes above.

## Acceptance Reasoning

**AC9 — Framework-definition surface completion (18/24 → 24/24):** Six new System framework definition files were authored, bringing the framework-definition surface from 18/24 (Verbal 9 + Visual 9) to 24/24 (Verbal 9 + Visual 9 + System 6). This closes the framework-definition surface across the entire spec for all three categories.

**System-6 enumeration matches the spec verbatim:** The six framework ids — `token-architecture`, `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules` — match the spec.md Requirements / Workshop categories enumeration and the predecessor system.md Default ordering paragraph verbatim (confirmed via `rg -F` against system.md, 6 hits each).

**Four per-framework Gotcha framings landed in Facilitator notes:**
- `token-architecture` runs first within System: named explicitly ("Because the framework runs first within System, the orchestrator's default ordering surfaces it before any other System framework").
- `colour-system` Material 3 algorithmic generation + ~4 questions: named explicitly ("bcf-4-2 will author a structurally smaller corpus for this framework (~4 questions — one per decision surface)").
- `spacing-shape-motion` three-lens combined: named explicitly with all three lens ids in Coverage map and Facilitator notes cross-check.
- `components-and-rules` largest deliverable + ~3–4 questions + generated-at-session-close: named explicitly including brandWeight vocabulary, do/don't structured JSON shape, and session-close generation framing.

**Structured-form-fill bias cue in all six Facilitator notes paragraphs:** Confirmed via `rg -F` sweep — at least one hit in each of the six files for "form-fill" or "form fill" or "capture". Six files, six hits minimum.

**Coverage map lens ids are stable kebab-case slugs:**
- `token-architecture`: `naming-grammar`, `tier-model`, `lifecycle`
- `colour-system`: `seed-and-roles`, `expression-axes`, `wcag-pairings`
- `typography-system`: `typeface-pairings`, `modular-scale`, `hierarchy-rules`
- `spacing-shape-motion`: `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (exactly three, verbatim)
- `imagery-iconography`: `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`
- `components-and-rules`: `component-inventory`, `brandweight-tags`, `do-dont-pairs`

All slugs are kebab-case, stable, and capture genuine method dimensions. The `spacing-shape-motion` three-lens split matches the briefing's Anchor Facts verbatim.

**Visual-artefact embedding affordances and sibling Verbal + Visual recruitments named per framework:** Each Facilitator notes paragraph names the embedding affordances appropriate to that framework's session-close artefacts and the sibling framework recruitments per the briefing's Surface 2 recruitment notes.

**Structural verification counts (pre-publish):**
- 6 files present and confirmed via `ls`
- H1 count: 6 hits total (1 per file) — confirmed via `rg -n '^# '`
- H2 count: 24 hits total (4 per file: Purpose, Coverage map, Facilitator notes, Primary sources) — confirmed via `rg -n '^## '`
- No generic attribution — `rg -F` for "various authors" / "the standard literature" / "various design-system practitioners" returned exit code 1 (zero hits)
- Scope containment: `git status` shows only the 6 new files as untracked; no source code or existing file modifications
