# Brand Creation Framework — Research Summary

This summary consolidates findings from four parallel web-research agents that ran during Phase 1 of `create-spec` for the brand-creation framework. The agents covered verbal-identity, visual-identity, design-system codification, and brand-as-living-practice frameworks. Findings shaped the 24-framework workshop inventory, the structural decisions (Logic-vs-Treatment tagging, dual-format outputs), and the rejected approaches (heavyweight Practice category, eager bundle synthesis, single-bundle output).

## Verbal-identity research — what was added beyond the prior brief

### New sub-frameworks
- **Brand Architecture** (David Aaker & Erich Joachimsthaler, *Brand Leadership* 2000; Wally Olins 1978–1989) — monolithic / endorsed / branded-house spectrum; prerequisite when sub-brands exist; informs naming + voice scope
- **Naming** (David Placek / Lexicon Branding 1982 — diamond brief + sound symbolism + parallel-team misbriefing; Catchword 6-step with code-names + project vocabulary; Anthony Shore / Operative Words — mile-wide-then-mile-deep; canonical descriptive↔abstract × real↔coined taxonomy grid)
- **Strategic Narrative** (Andy Raskin, ex-Salesforce/Zuora — undeniable change → winners/losers → promised land → obstacles → magic gift) — folded into messaging-hierarchy in the v1 inventory
- **AI-readable voice** (emerging 2025–2026 practice — YAML voice schema + system-prompt template + COSTAR-style prompt engineering + content-type prompt library + llms.txt + eval cases) — the differentiator output

### Upgrades to prior brief items
- Voice Anatomy → **Voice Chart** (Torrey Podmajersky, *Strategic Writing for UX* 2019/2024) — 5 rows: Concepts, Vocabulary, Verbosity, Grammar, Punctuation+Caps. Same idea as Voice Anatomy, more operational, AI-consumable
- Power-word lists → **Terminology Bank** (Jonathon Colman, three-dimensional content design) — managed taxonomy with synonyms + preferred/banned + disambiguation, not a flat list
- Voice Spectra grounded in **Nielsen Norman Group's 4 dimensions** (Kate Moran 2016) — funny↔serious / formal↔casual / respectful↔irreverent / enthusiastic↔matter-of-fact

### Folded into existing items (not standalone)
- **Adam Morgan's Challenger Brand framework** (eatbigfish, 1999 — 8 Credos, Lighthouse Identity) — folded into positioning as optional lens
- **Erika Hall's Conversational Design** (Grice maxims + "write the conversation without an interface first") — folded into messaging-hierarchy as generative exercise
- **Sarah Richards / Content Design London / GOV.UK** — folded into voice-system as non-negotiable content-design floor
- **IBM Carbon content guidelines + Mailchimp Voice & Tone + Kinneret Yifrah microcopy** — fold into voice-system and microcopy deliverables as exemplars

### Sources
- David Placek interview: https://www.lennysnewsletter.com/p/naming-expert-david-placek
- Lexicon Branding methodology: https://www.lexiconbranding.com/how-to-name-a-product-the-new-rules-for-effective-names/
- Catchword 6-Step: https://catchwordbranding.com/catchthis/create-the-perfect-brand-name/
- Andy Raskin's Strategic Narrative: https://medium.com/the-mission/the-making-of-a-great-sales-narrative-978938b3926
- Aaker Brand Architecture: https://howbrandsarebuilt.com/house-of-brands-branded-house/
- Podmajersky's Voice Chart: https://www.oreilly.com/library/view/strategic-writing-for/9781492049388/
- NN/G 4 Dimensions of Tone: https://www.nngroup.com/articles/tone-of-voice-dimensions/
- AI-voice emerging practice: https://searchengineland.com/guide/how-to-train-in-house-llms-on-brand-voice / https://www.brandedagency.com/blog/prompting-for-brand-voice / https://www.parloa.com/knowledge-hub/prompt-engineering-frameworks/

## Visual-identity research — what was added beyond the prior brief

### New sub-frameworks
- **Semiotic Positioning** (Greimas's semiotic square 1966; Andrea Semprini's 1992 brand application) — A / not-A / B / not-B with axes. Rigour underneath the three-words/spectra; forces articulation of not-A and the productive contradictions
- **Narrative Archetype** (Mark & Pearson's *The Hero and the Outlaw* 2001, with the Journal of Business Research 2022 critique that modern brands often hold archetype *pairs* not singletons) — added to Verbal as `archetype-expression` framework with pair-allowance
- **Sensorial Coherence** (Charles Spence's Crossmodal Research Lab, Oxford — peer-reviewed multisensory research with documented super-additive effects up to 1,207%) — Visual framework that flags non-visual channels (motion in v1; sonic deferred)
- **Fixed-vs-Variable Decomposition** (Patrik Hübner's Dynamic Brand Identities + MIT Media Lab 2014 Pentagram identity + Casa da Música) — every visual principle tagged invariant or parameterised. THE pattern that bridges human rationale and AI-applicability
- **Distinctive Asset Evaluation** (Jenni Romaniuk / Ehrenberg-Bass Institute, *Building Distinctive Brand Assets* 2018) — Fame × Uniqueness grid. Considered but DROPPED from v1: better fit for live operational governance than for published reference work (user feedback)
- **Inclusive Inputs** (Microsoft Inclusive Design Toolkit, 2016+; cognition expansion 2022) — recognise exclusion / learn from diversity / solve for one, extend to many. Fed in as visual-direction constraints, not bolt-on QA

### Folded into existing items
- Barthes's denotation/connotation/myth → analysis grammar inside `pattern-surfacing`
- Bonsiepe's rhetorical figures → tagging vocabulary inside `distilled-principles`
- Wolff Olins's tensions method → reframes three-word axes as productive polarities
- Vignelli's testable-rule format → templates the output structure of `distilled-principles`
- COLLINS's non-design adjacency → requirement in `reference-gathering`
- Warm/cool temperature dominance + accent → constraint in `personality-visual-coherence` (which itself folds into `pattern-surfacing`)

### Single most important structural insight
**Tag every framework output as Logic (invariant, AI-enforceable as hard constraint) or Treatment (variable, AI-enforceable as soft preference).** Adopted as the Logic-vs-Treatment tagging axis at framework-close (Option A for v1, with Option C as v2 upgrade trigger).

### Sources
- Greimas Semiotic Square: https://www.signosemio.com/pages/greimas/semiotic-square.php
- Mark & Pearson archetypes critique (JBR 2022): https://www.sciencedirect.com/science/article/pii/S0007681322001355
- Charles Spence multisensory: https://link.springer.com/book/10.1007/978-3-319-94977-2
- Patrik Hübner Dynamic Identities: https://www.patrik-huebner.com/datadesigndictionary/dynamic-identities/
- Pentagram MIT Media Lab: https://www.pentagram.com/work/mit-media-lab
- Microsoft Inclusive Design: https://inclusive.microsoft.design/
- Ehrenberg-Bass Distinctive Assets: https://marketingscience.info/brands-of-distinction/

## Design-system research — what was added beyond the prior brief

### New layer additions and grammar
- **Nathan Curtis / EightShapes Token Naming Grammar** — 6-slot positional: `namespace . category . concept . property . variant . scale` — adopted as canonical naming convention in `token-architecture`
- **IBM Carbon Layer Model + Theme Pairs** — abandoned light/dark variant tokens in v11 for a layer model with `layer-01 / layer-02 / layer-accent-01` plus per-theme contextual sets. Worth borrowing for stacked surfaces
- **Material 3 Roles + Schemes + HCT** — ~26 named roles algorithmically derived from a single seed colour via HCT colour space, guaranteeing WCAG-compliant pairs. Adopted as `colour-system` framework's algorithmic-role-generation method
- **Token Lifecycle** (Atlassian / GitLab Pajamas / Shopify Polaris) — `active / deprecated / sunset` + `replacedBy` pointer + codemod-friendly. Adopted as `token-architecture` lifecycle requirement
- **Productive vs Expressive expression axis** (IBM Carbon + Adobe Spectrum) — brand expression as a mode alongside light/dark and density. Adopted in `colour-system` and `typography-system`
- **Component `brandWeight` metadata** — `substrate | functional | expressive` — tells agents which components carry brand prominence. Adopted in `components-and-rules`

### AI-consumable formats
- **shadcn/ui Registry pattern** — explicit "distribution specification designed to pass context from your design system to AI Models." Adopted as the synthesis bundle's output-format model
- **llms.txt convention** — two-file split (~5K-token index + 1M+ full implementation). Adopted as bundle deliverable
- **W3C DTCG v1 stable Oct 2025** — explicit target for `tokens.json` format

### Atomic design re-examined
- **Brad Frost 2024–2025 — Subatomic + Recipes** — atoms-molecules-organisms-templates-pages remains useful as composition hierarchy; tokens are the missing subatomic tier underneath; recipes (product-specific compositions) are the tier above components. Don't fight atomic design — extend it both directions
- Atomic vocabulary adopted in `components-and-rules` framework

### WordPress specifics
- `theme.json` is the canonical design-token surface; Sage v11 + Acorn v5 auto-generate `theme.json` from Tailwind v4 `@theme` block. Adopted as optional bundle output behind target=WP flag

### Sources
- Curtis Naming Tokens: https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676
- Carbon Themes: https://carbondesignsystem.com/elements/themes/overview/
- Material 3 design tokens: https://m3.material.io/foundations/design-tokens
- Atlassian Tokens Changelog: https://atlaskit.atlassian.com/packages/design-system/tokens/changelog
- shadcn Registry Starter: https://vercel.com/templates/next.js/shadcn-ui-registry-starter
- W3C DTCG v1 announcement: https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- Brad Frost Subatomic: https://bradfrost.com/blog/post/introducing-subatomic-the-complete-guide-to-design-tokens/
- WordPress theme.json: https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/

## Living-practice research — what was considered and DROPPED

This research surfaced ~14 frameworks for treating brand as ongoing operational practice (Marty Neumeier's Brand Flip, Wolff Olins liquid/dynamic identity, Romaniuk's distinctive-asset register with Fame×Uniqueness, ADRs ported to Brand Decision Records, GitLab/Polaris/GOV.UK governance patterns, Mailchimp voice-as-system, AI tone QA, visual drift linting, refusal-as-brand-property, audit cadences, slow-rebrand evolution, continuous discovery, handoff problem / Brandpad / Frontify / Corebook°, solo-maker founder-led marketing).

**The whole layer was DROPPED in Phase 3** based on user feedback: brand at agency-scale-for-medium-to-large-companies is **external customer-facing published reference work** consumed by designers / copywriters / AI agents producing brand-conformant work, NOT a live operational governance system that constantly updates. The brand is *interpreted* by humans/AI doing application work; back-and-forth with the brand itself is occasional, not continuous.

Replaced with two lightweight ad-hoc routes:
- `check` — conversational idea-vs-brand test
- `foundation-impact` — on-demand discovery-foundation-change analysis with cited-section granularity

The Loop 3 wiring (drift-triggered workshop re-entry) was also dropped — the user does not experience the level of flux that would warrant continuous monitoring.

### Sources (for reference even though dropped from v1)
- Marty Neumeier Brand Flip: https://www.martyneumeier.com/the-brand-flip
- Jenni Romaniuk Distinctive Assets: https://global.oup.com/academic/product/building-distinctive-brand-assets-9780190311506
- ADR site: https://adr.github.io/
- GOV.UK 2025 brand refresh: https://designnotes.blog.gov.uk/2025/04/04/how-we-refreshed-the-government-digital-service-brand-and-what-were-doing-differently/
- Mailchimp Voice & Tone: https://styleguide.mailchimp.com/voice-and-tone/
- W3C Design Tokens lint tooling: https://www.npmjs.com/package/designlang
- Brandpad / Corebook° / Frontify handoff: https://www.corebook.io/brand-stories/corebook-studio-how-to-handoff-brand-project-to-the-client

## Pattern across all four agents — what made the cut

Three properties recurred in frameworks that survived the pruning:

1. **Evidence-supported.** Peer-reviewed (Spence), large-N empirical (Romaniuk — though dropped on scope), validated practice (Microsoft IDT), long-standing structuralist theory (Greimas/Barthes), or canonical practitioner (Vignelli/Scher/Curtis).
2. **AI-applicable as structured output.** Tag-based, slot-based, or schema-based outputs that AI agents can consume without ambiguity. Logic-vs-Treatment tagging, Fixed-vs-Variable decomposition, DTCG token format, shadcn registry pattern, structured do/don't JSON.
3. **External customer-facing.** No internal governance, no employee/culture branding, no organisational change management. The framework's audience is the brand's *external audience* (customers, prospects, market).

The prior brief's 4-layer structure (Verbal / Visual / System / Living) survived as 3 categories + 2 ad-hoc routes. The 4th layer's content was either dropped (operational governance) or replaced with lighter mechanisms (`check`, `foundation-impact`).
