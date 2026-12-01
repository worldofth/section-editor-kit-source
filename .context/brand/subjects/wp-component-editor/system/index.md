<!-- Provenance:
  - .context/discovery/subjects/wp-component-editor/foundation.md (foundation grounding)
  - .context/brand/subjects/wp-component-editor/syntheses/verbal.md (category synthesis)
  - .context/brand/subjects/wp-component-editor/syntheses/visual.md (category synthesis)
  - .context/brand/subjects/wp-component-editor/syntheses/system.md (category synthesis)
  - Session artefacts cited inline per section under .context/brand/subjects/wp-component-editor/sessions/
  - Name status (SEK final): maker confirmation 2026-07-08, superseding naming-v1.md's chosen-pending-clearance
-->

# SEK — Section Editor Kit: Brand System

This is the canonical markdown mirror of the SEK brand bundle. It is derived from the workshop session artefacts and category syntheses named in each section's provenance; it is regenerated, never hand-edited. The rendered visual companion is `index.html`; the machine-consumable files are `tokens.json`, `voice.yaml`, and `rules.json`; AI agents start at `llms.txt`.

## What SEK is

SEK (Section Editor Kit) is a **section system for WordPress**, built for Roots/Sage developers and the agency teams they work in. Its conviction: **meaning is the carrier of value** — the standard WordPress stack erodes section-meaning across every handover, and SEK exists so the value a maker builds into their sections survives into the client's daily operation of the site. (← foundation.md "Brand purpose", "Core message"; messaging-hierarchy-v1.md)

The umbrella positioning line is **"Sections, first-class in WordPress"**, carried by three competitor-tested key messages: one place to build a section with the whole thing in view, so meaning carries through to the editor; config as the source of truth in version control — reviewable, portable, no database drift; and sections as a built-in primitive, not one you assemble from custom fields. (← messaging-hierarchy-v1.md; ai-voice-v1.md)

The name is final: SEK, decided per maker confirmation 2026-07-08. The codebase rename (`wce` → `sek`; component → section in **user-facing strings only** — React identifiers keep their names) is planned post-brand-work. (← naming-v1.md; components-and-rules-v1.md)

## The three words

**IS** (what the brand stands for): **flow + agency + grounded**. **SOUNDS** (how it writes): **considered + grounded + precise**. The two share the *grounded* axis and specialise elsewhere — character pursues flow and agency; voice earns through consideration and points through precision. (← foundation.md "The three words")

## Voice at a glance

Persona: **Creator primary, Caregiver secondary** — the maker whose care reaches the next person through the structure of what was made; the shadow to avoid is self-indulgent making without care for the audience, the same failure as clever-competence. Personality: Competence primary, Sincerity (down-to-earth) secondary; Sophistication and Excitement excluded. (← archetype-expression-v1.md; aaker-dimensions-v1.md via verbal.md)

Spectra (NN/G): 80% serious · 55% casual · 80% respectful · 80% matter-of-fact, enthusiasm as undercurrent only. The sentence signature is the three-beat: *here it is → why it is built that way → how that creates and protects meaning*. Care is equipping toward action, never saccharine reassurance. Hype is the reader's reaction to comprehension, never brand-manufactured. (← voice-system-v1.md)

Hard rules: **no em dashes** (an AI-writing tell for an AI-skeptical dev audience); the banned-terms list (solution, page builder, component, block, custom fields, seamless, easy/simple-as-claims, powerful, clever, and the rest — see `voice.yaml`); *section* is the core term, never component or block; sentence-case headings, serial commas, monospace technical terms. (← voice-system-v1.md; terminology-bank-v1.md; ai-voice-v1.md)

## Visual direction

The preamble over everything: **the tool never competes with the user's work.** Four testable principles enforce it: the field is quiet, the moments earn their noise; guide with many hands, whisper with each; warmth is the material, never the coating; leave tolerances — the content moves. All four are Logic: each eliminates a whole category of visual move. (← distilled-principles-v1.md)

The cross-channel engine is **field-and-moments**: a quiet, disciplined field (warm neutrals, small corner eases, strict geometric body type, structured spacing) with warmth and expression concentrated where the user acts. The seven perceptual axes are **bimodal nets, not middles** — each carries a field lean, a sanctioned break, and a budget; designing to the literal middle is off-brand. Positions (% toward second pole): cool→warm 40–45, geometric→organic 40, restrained→expressive 45, dense→open 40 editor / 67 marketing, soft→sharp ~60, minimal→maximal ~30, classical→contemporary ~65. (← aaker-visual-bridge-v1.md; visual-spectra-v1.md)

Aesthetic north star: Japanese woodworking and domestic space — invisible structure, warmth intrinsic to material, the warm grid, humble utility elevated by craft. (← reference-gathering-v1.md)

## The system

**Colour.** Seed `#1B3629` (HCT 165/19/20), a dark warm green calibrated through live exploration. The palette's chromatic structure is a **triad**: green identity, amber warm reserve (tertiary `#77592A`), lavender cold highlight (secondary `#744D99` — information, selection, focus). Warm neutral override in both schemes: cream surface `#F4F0E9` light, warm dark `#1E1B16` dark — warmth survives dark mode. Error red appears only at the moment of consequence. WCAG AA floor with **zero exceptions** — tones move instead; AA is the target, not AAA (the headroom is kept as design flexibility). Colour values are CAM16-certain: regenerated from the seed and per-palette anchors by `scripts/generate-tokens.mjs` (sek-brand-application sba-4-1, 2026-07-11); do not hand-edit the token values — run `npm run generate:tokens`. (← colour-system-v1.md incl. continuation; token values in `tokens.json`)

**Typography.** Bitter (display serif, 500/600) + Manrope (body/UI sans, 400/600, 700 for maximum clarity) + Roboto Mono (technical register, 0.9em inline). Chosen for uniform sturdy stroke width — no thin elements, no high-contrast faces. Scale: base 18px, minor third (1.2); the Bitter/Manrope handover sits at the lg/xl boundary (26px) — below it Manrope holds everything. **Manrope-only inside the React editor app**; Bitter appears solely on the PHP admin dashboard page titles. No italics anywhere; emphasis is weight-shift. Marketing display scales fluidly; editor type never scales. (← typography-system-v1.md)

**Spacing.** No custom spacing scale — **Tailwind's native scale is the spacing vocabulary** (the lean-tier rule; this supersedes token-architecture's `--sek-space-500` worked example). What the brand adds is control discipline: cluster band (~1–6 utilities) for within-component relationships, layout band (8+) for structure, density registers selecting band ends per surface, every gap answerable to whitespace-is-semantic. (← spacing-shape-motion-v1.md; system.md "Tensions held")

**Shape.** Radius vocabulary: 0 / 2px / 4px / pill — the 6–16px middle band is deliberately absent (the enforcement of field-and-moments in shape; pills are reserved for interactive moments). Nested rounding follows the concentric-corner formula: inner = outer − padding. (← spacing-shape-motion-v1.md; fixed-vs-variable-decomposition-v1.md)

**Motion.** "SEK moves like a well-made drawer closing: a confident start, a long soft settle, and the warmth in the timing, not the bounce." Ease-out family only — `ease-out` (0.3, 0.15, 0.18, 1) as workhorse, `ease-out-cubic` (0.33, 1, 0.68, 1) mid tier, `ease-out-expo` (0.16, 1, 0.3, 1) long tier; circ, quint, and overshoot tested and rejected — spring physics is categorically out. Durations 250/400/1000/1500ms; staggers 25–150ms with smaller trailing amplitudes (the stagger is the warmth device). Returns quick, arrivals get the ceremony. Reduced-motion: durations collapse to 1ms, events preserved. (← sensorial-coherence-v1.md; spacing-shape-motion-v1.md)

**Tokens.** Namespace `sek`; Curtis six-slot grammar (namespace.category.concept.property.variant.scale), used slots always in grammar order; collision-by-specificity, synonyms banned; code-English spelling (`color`). Three tiers with alias-always referencing — and the enforcement teeth: **only semantic and component tokens compile to Tailwind utilities; primitives are unreachable from application code.** Lifecycle: active → deprecated (mandatory `replacedBy`) → sunset, codemod-shaped migrations. The alias-always and no-spacing-scale decisions are both contingent on Tailwind as the toolchain. (← token-architecture-v1.md; system.md "Cross-framework patterns")

**Imagery and iconography.** The screenshot is the hero, treated honestly — real UI, real states, no doctoring. Illustration is diagrammatic, never decorative. Photography exists only as in-screenshot demo content, curated to the material-warmth register — demo content is brand surface. Icons: **Lucide** (24-grid, 2px stroke, round caps, stroke-only), entering only through the icon registry; withheld unless they accelerate recognition. The one-line imagery test: if it makes the tool look impressive rather than the work legible, it fails. (← imagery-iconography-v1.md)

## Component rules

Components carry `brandWeight`: **substrate** (structural, must not flex the brand), **functional** (the quiet field — the bulk), **expressive** (conforms most tightly to the Logic set). SEK's expressive tier is **the caregiver moments**: SaveValidator (safe-to-fail), InactiveFieldsPanel (lost values), reconciliation surfaces, toasts, onboarding, and the primary pill button — the brand concentrates where the user is caught, equipped, or welcomed. Full machine-readable rules with principle citations: `rules.json`. (← components-and-rules-v1.md)

## Held tensions

Three tensions are deliberately open, per the system synthesis: the **spacing supersession** (token-architecture-v1 still teaches the voided `--sek-space-500` example — read spacing-shape-motion-v1 alongside it); **amber against the warmth ceiling** (the tertiary is amber while I6 bans amber accents — scoped to field/ambient vs contained reserve; Phase 8 live-render (sek-brand-application/sba-8-1) confirmed zero tertiary-token consumption but found one unrelated ambient-amber surface via Tailwind stock utilities in `FieldRenderer.tsx`'s "field type not available" notice, reachable on free-tier builds — the tripwire fired and was remediated at the sba-8-review gate: the banner was retoned off the Tailwind amber utilities onto the SEK semantic muted idiom (`border`/`bg-muted/50`/`text-muted-foreground`), so the tension re-closes and the app is now amber-clean at both the token and rendered-colour levels; the tripwire stands as a live test for any future ambient amber); and the **watched temperature coordinate** (committed 40–45, drifted 55–60, corrected by the lavender — app-scoped live-render confirmation landed Phase 8 of sek-brand-application/sba-8-1: net reading warm-but-checked, no overshoot observed; marketing surfaces still unverified). (← system.md "Tensions held")
