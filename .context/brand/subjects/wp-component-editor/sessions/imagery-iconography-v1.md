# Session: imagery-iconography — wp-component-editor — v1

This was the fifth System-category session, and the one that formally closed the visual category's last open hold: Lucide, provisional since reference-gathering pending icon-and-typeface harmony, is confirmed as SEK's icon set. The session's other defining move was a scoping correction from the subject: the facilitator drafted photography as a third asset register (material texture, sparingly used), and the subject collapsed it — photography is not a register at all; photos exist only as content *inside* app screenshots, the ACF pattern, where image fields shown doing their job double as the screenshots' colour moments. The session recruited reference-gathering-v1 (the ease-and-warmth selection filter, the Japanese material-culture adjacency, and the anti-collection's four hard constraints) and aaker-visual-bridge-v1 (iconography-follows-UI: one geometric-grounded vocabulary, clarity governs). All six corpus questions were deployed across the three lenses, several resolved as table-confirms per the framework's own form-fill guidance.

## Photographic and illustration style

The affirmative direction has two live registers, not three. **Product imagery is the primary register: the screenshot is the hero, treated honestly** — real UI on its real cream field, no doctored states, no fake data, no gloss. Framing may warm the presentation (generous surround, warm surface, concentric corners on any framing chrome), but the pixels are true. This is kanna-planed honesty applied to marketing: the finish is the surface. **Illustration is diagrammatic, not decorative** — it exists to explain what pixels cannot show (the section mental-model, config-to-render flow, the handover), drawn in the brand's own vocabulary: geometric-grounded forms, the 2/4px stroke discipline, flat warm palette from the committed roles, joinery as the recurring visual metaphor. No illustration that is merely mood.

**Photography exists only as in-screenshot demo content** — and that produced the session's most useful new rule: the example content inside demo screenshots is itself curated. In-field images draw from the material-warmth register (wood, craft, interiors, natural light), so even the demo data carries the brand's temperature. **Demo content is brand surface.**

Tone: calm, warm, unhurried. Treatment: soft natural light, warm cast consistent with the cream field, no heavy filters, no drama gradients.

The anti-direction, anchored in the anti-collection: **no performative product imagery** (floating 3D mockups, glossy device renders, doctored screenshots — the Elementor anchor: imagery serving the tool's self-celebration); **no decorative abstraction** (isometric clip-art people, 3D blob gradients, neon mesh — the Stripe Press anchor: loftiness); **no stock humanity** (people-at-laptops, high-five teams — SEK's warmth is material and structural, never staged); **no cold darkness** (dark-context imagery obeys warmth-survives-dark-mode). The one-line test: **if the image makes the tool look impressive rather than making the work legible, it fails.**

## Icon grammar

**Lucide is formally confirmed.** The contingency held since reference-gathering closes on the evidence accumulated since: Manrope's geometric skeleton and Lucide's stroke vocabulary are kin (the typography session's finding), the arrows-and-chevrons test passed at selection, and no counter-evidence emerged. The grammar — Lucide's own convention, confirmed as SEK's spec:

| Property | Spec | Rationale |
|---|---|---|
| Grid | 24×24, 1px internal padding | Lucide native; optical sizes 16/20/24 in UI |
| Stroke width | 2px at 24px, scaling proportionally | The stroke and the corner ease speak the same weight |
| Caps / joins | Round | The warmth whisper — geometric skeletons, softened terminals, Manrope's own move |
| Fill | Stroke-only; no filled variants | One vocabulary; filled icons are a different register |
| Colour | Icons inherit text colour; never decorative colour | Iconography follows UI; the error red obeys its moment fence |

Extension rules: prefer an existing Lucide glyph before drawing custom; custom icons are drawn on Lucide's grid, stroke, and cap conventions and judged by kinship with its arrows and chevrons; every icon — stock or custom — enters through the project's single icon registry (`src/lib/iconRegistry.ts`, already the codebase's one sanctioned barrel), keeping the set auditable with no rogue imports to drift the grammar.

Withholding rule: icons never appear as decoration or to fill space — an icon exists to accelerate recognition of an action or state. No icon-per-menu-item by default, no icons doubling already-clear text, and destructive icons sit neutral until their moment (the red-trash-icon fix, now expressed in the icon grammar as well as the colour system).

## Asset usage rules

The substitution rule is a hierarchy of honesty: **when a real screenshot can show it, the screenshot wins — always.** Illustration is permitted only where the concept is not visible in pixels, and never as a substitute to make the product look better than it currently does: an illustrated idealisation of the UI is the doctored-screenshot ban in a different coat. Screenshots appear in marketing and docs alike; diagrams accompany rather than replace; in-screenshot demo content follows the curation rule.

Decorative vs informational classifies by one question: **does removing the asset lose information?** Informational assets (screenshots the text refers to, all diagrams, any icon carrying state) require alt text describing the meaningful content; diagrams additionally keep their explanation in the surrounding prose — the diagram illustrates the text, the text never depends on the diagram (guide-with-many-hands applied to documentation). Diagrams obey the colour rules: AA contrast for meaningful strokes, never colour as the only differentiator. Decorative assets take empty alt and stay out of the accessibility tree — and an asset that resists classification is usually decoration pretending to inform, which the anti-direction already bans.

---

```yaml
questions-deployed:
  - id: affirmative-style-direction-from-references
    lens: photographic-illustration-style
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject collapsed the drafted third register: photography is not standalone — photos exist only as in-screenshot demo content (the ACF pattern), producing the demo-content-is-brand-surface rule"
  - id: anti-direction-and-failure-example
    lens: photographic-illustration-style
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Confirmed on the Elementor and Stripe Press anchors; no additional ecosystem specimen named"
  - id: icon-stroke-style-and-grid-spec
    lens: icon-grammar
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Lucide's native convention confirmed as SEK's spec; stroke weight and corner ease noted as speaking the same register"
  - id: icon-set-reference-and-custom-extension-rules
    lens: icon-grammar
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Lucide formally confirmed, closing the reference-gathering contingency; registry-only entry rule ties the grammar to the codebase's existing iconRegistry barrel"
  - id: imagery-vs-illustration-substitution-context
    lens: asset-usage-rules
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Screenshot-wins hierarchy confirmed; illustrated idealisation of the UI named as the doctored-screenshot ban in a different coat"
  - id: decorative-vs-informational-asset-accessibility
    lens: asset-usage-rules
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Removal-test classifier confirmed with prose-equivalence for diagrams and the no-colour-alone rule"
lenses-touched:
  - photographic-illustration-style
  - icon-grammar
  - asset-usage-rules
logic-treatment-tags:
  - artefact-name: "The screenshot is the hero, treated honestly — real UI, real states, no doctoring"
    tag: logic
    rationale: "Kanna-planed honesty applied to marketing; a doctored screenshot breaks the authenticity contract"
  - artefact-name: "Photography is not a standalone register"
    tag: treatment
    rationale: "Current scoping — photos may enter later if a real need appears; the honesty rules would govern them"
  - artefact-name: "Demo content is brand surface — in-field example images curated to the material-warmth register"
    tag: logic
    rationale: "Even example data carries the brand temperature; the screenshots' colour moments are designed, not accidental"
  - artefact-name: "Illustration is diagrammatic, never decorative — drawn in the brand's own vocabulary"
    tag: logic
    rationale: "Illustration exists to explain; mood illustration is the Stripe Press loftiness ban applied"
  - artefact-name: "Imagery anti-direction with the one-line test: impressive-over-legible fails"
    tag: logic
    rationale: "No performative product imagery, no decorative abstraction, no stock humanity, no cold darkness — the preamble applied to pixels"
  - artefact-name: "Lucide confirmed; grammar 24-grid / 2px stroke / round caps / stroke-only / inherits text colour"
    tag: logic
    rationale: "The reference-gathering contingency formally closed; stroke weight and corner ease speak the same register"
  - artefact-name: "Icons enter only through the icon registry (src/lib/iconRegistry.ts)"
    tag: logic
    rationale: "The grammar stays auditable; no rogue imports drift the set"
  - artefact-name: "Icons withheld unless they accelerate recognition of an action or state"
    tag: logic
    rationale: "Icons are never decoration; destructive icons sit neutral until their moment"
  - artefact-name: "Screenshot-wins substitution hierarchy"
    tag: logic
    rationale: "Illustration only where pixels cannot show the concept; idealised UI illustration is banned"
  - artefact-name: "Removal-test classifier with alt and prose-equivalence requirements; diagrams never colour-alone"
    tag: logic
    rationale: "Guide-with-many-hands applied to documentation assets"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
  - foundation-section: "Brand purpose"
session-retrospective-notes: "Four carries: (1) The Lucide contingency is formally closed — the visual category's last open hold. (2) components-and-rules inherits the icon registry rule, the destructive-icon fence, and the demo-content curation rule. (3) Concrete task fallout: curate a small demo-content image library (material-warmth register — wood, craft, interiors, natural light) before marketing screenshots are produced. (4) System stands at 5 of 6 with only components-and-rules remaining; it consumes every token framework before it."
re-entry-markers: null
```
