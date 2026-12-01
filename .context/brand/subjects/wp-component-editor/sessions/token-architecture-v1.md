# Session: token-architecture — wp-component-editor — v1

This was the first System-category session for the subject, opening the category after all nine Verbal and all nine Visual frameworks closed with syntheses. The session ran with the structured form-fill rhythm the category's character calls for: the facilitator drafted contract clauses and worked examples, the subject confirmed, corrected, or redirected. All six corpus questions were deployed across the three lenses, and the corrections the subject made — twice from direct practitioner experience — turned out to be the most load-bearing content of the session. The deliverable is the naming contract, tier model, and lifecycle rules that every downstream System framework (colour, typography, spacing-shape-motion, imagery-iconography, components-and-rules) inherits.

One terminology note for future readers: the brand's terminology bank bans "component" in product language (the product's primitive is the *section*), but this artefact uses "component" in its design-token sense — Curtis's component tier, per-component tokens scoped to UI parts like buttons and fields. The two vocabularies do not collide: token names are code surface, not brand surface.

## Naming grammar

The namespace is settled: **`sek`**. During the session the facilitator framed this as carrying rename risk, and the subject corrected the premise — SEK is decided and final, not pending clearance; the codebase rename is simply planned for after the brand workshops complete. So the namespace clause reads without contingency: the namespace is `sek` because the brand is SEK. Three characters survives being typed hundreds of times a day, it is distinctive in WordPress's crowded global CSS prefix space where `wp-`, theme slugs, and plugin prefixes all share one namespace, and it carries the brand identity anchor into every token name.

The grammar is Curtis's six-slot positional structure — `namespace.category.concept.property.variant.scale` — with dots becoming hyphens in CSS custom-property form. The worked examples, confirmed with two corrections:

| Slot | Colour token | Typography token | Spacing token |
|---|---|---|---|
| namespace | `sek` | `sek` | `sek` |
| category | `color` | `font` | `space` |
| concept | `accent` | `display` | — |
| property | `background` | `size` | — |
| variant | `hover` | — | — |
| scale | — | `lg` | `500` |

Giving `--sek-color-accent-background-hover`, `--sek-font-display-size-lg`, `--sek-space-500`.

The first correction: token spelling is code-English. The subject writes `colour` in prose and `color` in code, and tokens are code — so the `u` drops, matching the DTCG `$type: "color"` convention and the wider ecosystem. The second correction: the facilitator's draft put the spacing scale midpoint at 400 (Atlassian-style); the subject moved it to **500** on base-10 logic — half of ten is five. The numeric scale runs 100–900 with headroom for intermediate steps (550-style) if a gap ever needs splitting. Type sizes stay t-shirt-sized (`sm`/`md`/`lg`) because that scale is small and named by role.

Optionality: `namespace` and `category` are always present; `concept`, `property`, `variant`, and `scale` are each optional but positional — a slot that is used always appears in grammar order, never shuffled. `accent-background-hover` is legal; `hover-accent-background` is not. Collisions are resolved by adding the more specific slot, never by inventing a synonym: if `--sek-color-accent-background` exists and a button-scoped variant is needed, the new token gains specificity (`--sek-button-color-background`), it does not reach for `accent-bg`, `accent-fill`, or `accent-surface`. Synonyms are how grammars rot.

## Tier model

Three tiers — primitive, semantic, component — with routing rules shaped by the session's most consequential exchange. The subject's correction to a facilitator side-comment set the colour model: numeric steps in a tonal scale must encode *brightness position*, not importance — forcing every brand colour to sit at 500 would distort the scale itself. So tonal scales are brightness-indexed ladders of primitives (`sek.color.green.100`…`sek.color.green.900`), and the brand's chosen colour is a semantic token aliasing whichever step it actually lands on. The colour-system session inherits this as a constraint: place the brand colour on the scale; never bend the scale around the brand colour. The "500 = middle" convention belongs to spacing only.

| Tier | Example | Who addresses it |
|---|---|---|
| Primitive | `sek.color.green.600`, `sek.space.500` | Only the tier above: semantic definitions and the Tailwind `@theme` wiring. Never application code. |
| Semantic | `sek.color.accent`, `sek.font.display.size.lg` | The default tier for everything: component code via Tailwind utilities, the editor preview. |
| Component | `sek.button.color.background` | Only that component's own styles; created sparingly, for scoped overrides that shouldn't ripple. |

Referencing discipline: semantic tokens never hard-code values — they alias primitives via DTCG `{group.reference}` syntax, and raw values live in exactly one tier. When the accent shifts a tonal step, one alias edit re-themes everything; light/dark schemes become re-aliasing exercises rather than value rewrites. The subject accepted this as absolute *with a named condition*: the discipline is adopted because Tailwind is the CSS tool. Tailwind's theme layer makes semantic tokens nearly free at build time; under SCSS the subject would push back, having seen semantic-layer overuse massively bulk built CSS. The corollary clause: the semantic tier stays deliberately lean, because Tailwind's utility surface already does the job overly specific semantic tokens would bloat into. If the toolchain assumption ever changes, this is the clause to re-examine.

The session's depth moment came when the subject named their historical failure modes with semantic tiers: coverage gaps (the colour you need has no semantic home, so you reach into primitives) and opaque mapping (word-based semantic names hide which primitive you're getting, so choosing feels like guesswork) — which in past projects led to abandoning the semantic tier entirely. The contract answers each directly. First, the semantic tier is a closed, complete role set, not an ad-hoc pile — the colour-system session will generate it Material-3-style (~26 roles), complete by construction, and a genuine gap is fixed by extending the semantic tier deliberately, never by bypassing it. Second, every semantic alias is documented in a single mapping table (`sek.color.accent` → `green.600`), so the primitive behind a semantic is a lookup, never archaeology. Third, the enforcement teeth: **only semantic and component tokens compile to Tailwind utilities; primitives get no utilities at all.** There is no `bg-green-600` class to reach for, only `bg-accent` — the historical workaround becomes mechanically unavailable, and coverage gaps surface immediately as missing utilities rather than silently absorbed hacks.

One boundary clause above the token system: the YAML section-config layer, where end users touch settings, stays *above* tokens entirely — it offers curated choices that map to semantic tokens internally. End users never see token names.

## Lifecycle

Atlassian's three-state model: **active** → **deprecated** → **sunset**. Every deprecation must carry a `replacedBy` pointer naming its successor — no orphan deprecations — and migrations are codemod-shaped: mechanical find-and-replace along the pointer, which the positional grammar makes tractable.

| State | Meaning | Conventions |
|---|---|---|
| active | In use, supported | Default state for all tokens at authoring |
| deprecated | Still works; successor named | `replacedBy` mandatory; tooling warns on use |
| sunset | Removed | Codemod has run; token deleted from the corpus |

The concrete first candidate, confirmed by the subject: the existing styling surface. Whatever the codebase carries today — Tailwind default-palette classes, ad-hoc custom properties, hardcoded values — is deprecated-at-birth the moment the token system lands; each usage maps `replacedBy` to a semantic token and migrates wholesale once colour-system and typography-system produce real values. Sunset timing is deliberately left loose while the product is pre-release: no versioned deprecation window is fixed until there is a public API to protect.

---

```yaml
questions-deployed:
  - id: namespace-value-and-rationale
    lens: naming-grammar
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "SEK name status clarified at session close: decided and final, codebase rename planned post-workshops"
  - id: six-slot-grammar-worked-example
    lens: naming-grammar
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Spacing midpoint moved 400 to 500 on base-10 logic; raised the question of whether 500-as-middle carries to colour tonal scales"
  - id: slot-optionality-collision-scenario
    lens: naming-grammar
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject corrected the colour-midpoint side-comment: tonal scales must be brightness-indexed, semantics alias into the scale — carried into the tier-model lens"
  - id: primitive-to-semantic-referencing-discipline
    lens: tier-model
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Alias-always discipline accepted as contingent on Tailwind; toolchain assumption flagged for the lifecycle notes and re-examination if the CSS tool changes"
  - id: tier-model-consumer-routing
    lens: tier-model
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject's historical semantic-tier failure modes (coverage gaps, opaque mapping) produced the enforcement rule: primitives compile to no Tailwind utilities"
  - id: deprecation-and-sunset-path
    lens: lifecycle
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: null
lenses-touched:
  - naming-grammar
  - tier-model
  - lifecycle
logic-treatment-tags:
  - artefact-name: "Namespace is sek"
    tag: logic
    rationale: "The brand identity anchor in every token name; the SEK name is final"
  - artefact-name: "Six-slot positional grammar; used slots always appear in grammar order"
    tag: logic
    rationale: "Parseability breaks if slot order shuffles"
  - artefact-name: "Collision-by-specificity; synonyms banned"
    tag: logic
    rationale: "Synonyms rot the grammar; disambiguation adds the more specific slot"
  - artefact-name: "Token spelling is code-English (color, not colour)"
    tag: logic
    rationale: "One spelling or the grammar forks; matches DTCG and ecosystem convention"
  - artefact-name: "Numeric spacing scale with 500 midpoint"
    tag: treatment
    rationale: "A value choice, not a test — the scale shape could flex without breaking the brand"
  - artefact-name: "Tonal scales are brightness-indexed; semantics alias into the scale, never bend it"
    tag: logic
    rationale: "Distorted scales corrupt every downstream pairing and contrast relationship"
  - artefact-name: "Alias-always: semantic tokens never hard-code values"
    tag: logic
    rationale: "Re-theming and dark-mode re-aliasing only work if the alias chain is the only path; contingent on Tailwind as toolchain"
  - artefact-name: "Closed semantic role set; gaps extended deliberately, never bypassed"
    tag: logic
    rationale: "Ad-hoc semantic growth is the subject's documented historical failure mode"
  - artefact-name: "Primitives do not compile to Tailwind utilities"
    tag: logic
    rationale: "The enforcement teeth: makes reaching past the semantic tier mechanically unavailable"
  - artefact-name: "YAML section configs sit above the token system"
    tag: logic
    rationale: "End users pick curated choices that map to semantic tokens internally; they never see token names"
  - artefact-name: "Deprecations always carry replacedBy; migrations codemod-shaped"
    tag: logic
    rationale: "Orphan deprecations accumulate token debt the grammar was designed to prevent"
  - artefact-name: "Sunset timing loose while pre-release"
    tag: treatment
    rationale: "Deliberately unfixed until there is a public API to protect"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "The alias-always referencing discipline is explicitly contingent on Tailwind as the CSS toolchain. If the toolchain ever shifts (e.g. toward SCSS), re-examine the semantic-tier discipline: the subject's past experience is that semantic overuse massively bulks built CSS outside a utility compiler. Carry this as a standing assumption check for all downstream System sessions."
re-entry-markers: null
```
