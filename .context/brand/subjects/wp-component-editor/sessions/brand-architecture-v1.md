# Session: brand-architecture — wp-component-editor — v1

This session opened the brand-architecture framework against the wp-component-editor subject and ran short and decisive, as a solo-product monolithic brand tends to. The value was not in discovering a complex portfolio but in making an implicit architecture decision explicit, and in converting the one genuine ambiguity — the paid add-on surface — into a resolved position. The discovery foundation had already set a strong prior: a positioning statement framing a single "section system for WordPress" with a multi-tier *audience* (dev, editor, customer) rather than multiple product *brands*. The session confirmed that prior, hardened it into stated architecture, and surfaced one live downstream thread — the masterbrand name itself needs replacing.

## portfolio-map

Asked to inventory what sits under the brand today and how each piece relates to the whole, the subject described a singular product spoken about in singular terms — its features, how it compares to known competitors, how the decisions cohere into one experience for dev and editor under the caregiver idea. This is monolithic-model language: "our product," not "our product family," with no offering carrying a standalone identity. Two things surfaced as follow-ups. First, a name dissatisfaction: "WP Component Editor" fights the section-centric language used throughout the app, and the subject wants this branding work to produce a better name. Second, an add-on surface — smaller tacked-on capabilities planned for the future, the concrete example being a manual image-crop-position field type (letting an editor choose the crop anchor instead of defaulting to centre on resize). The open question the add-ons raised was whether they would be sold as separate branded items or folded into the product; that question carried straight into the spectrum-position lens.

## spectrum-position

Placed on the monolithic↔branded-house spectrum for both current and ideal state, the subject sits firmly at the monolithic end and wants to stay there — current state equals ideal state, no gap to resolve. The load-bearing moment was the add-on test. Writing the decision down, the subject resolved it in-session: the field-type capabilities become part of **premium** rather than standalone add-ons. The reasoning was threefold and coherent — folding capabilities into premium signals live development and support, it feeds future marketing pushes with something concrete to point at, and splitting effort into a separately-branded pluggable piece fails from technical, brand, and marketing perspectives simultaneously. This makes premium a *tier* of the one product, not a second brand, and confirms there are no sub-brands and none wanted. Notably the architecture here was decided deliberately in the session rather than inherited as an accumulated default — the reasoning is explicit and therefore defensible against future drift.

## naming-scope

With the monolithic decision settled, the naming implication followed cleanly. The subject confirmed the shared-name-family constraint: new capabilities get descriptive names *under* the masterbrand (e.g. "*[Name]* — image crop positioning"), never their own standalone brand names, and no foreseeable capability — companion app, hosted service, marketplace — was identified as wanting to break out. On the name itself, the subject reinforced that *section* is a deliberately load-bearing word: it is the mental model being sold to users as the primary way of thinking about the system, so the eventual name must foreground it. The direction on the WordPress substrate resolved through a sharp analogy: ACF ("Advanced Custom Fields") anchors itself to a WordPress concept — custom fields — and the subject wants to move the opposite way, naming the *service the plugin provides* rather than the substrate it sits on. This session does not pick the name; it sets the brief the dedicated naming session inherits — foreground *section*, name the service over the substrate, shared name family under one masterbrand. One sub-question is carried forward for that session: how much WordPress legibility, if any, survives in the name.

## voice-scope

The final architecture implication was tested against the multi-tier audience: should a line of dev-facing marketing and a line of in-product editor UI copy sound like the same brand, or do the tiers need genuinely different voices? The subject agreed that one voice with many tones makes the most sense — *considered + grounded + precise* (from the foundation's SOUNDS-axis) as the single recognisable personality, with tone dialling terse-and-precise in a tooltip versus reasoning-led in a marketing essay. This settles that the downstream voice-system session authors one voice chart, not a family of charts, even though the brand serves distinct audience tiers.

---

```yaml
questions-deployed:
  - id: current-offering-family-inventory
    lens: portfolio-map
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Name dissatisfaction surfaced (WPCE fights the section-centric app language); add-on field-types surfaced as the portfolio wrinkle"
  - id: sub-brand-introduction-language
    lens: portfolio-map
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
  - id: monolithic-vs-house-spectrum-placement
    lens: spectrum-position
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Add-on tension resolved in-session — field types fold into premium, not standalone; premium is a tier not a sub-brand"
  - id: name-family-constraints-from-architecture
    lens: naming-scope
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Existing name flagged for replacement; ACF-inverse brief — foreground section, name the service over the substrate"
  - id: single-voice-or-register-family
    lens: voice-scope
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
lenses-touched:
  - portfolio-map
  - spectrum-position
  - naming-scope
  - voice-scope
logic-treatment-tags:
  - artefact-name: "Monolithic model — single masterbrand; premium is a tier, not a sub-brand"
    tag: logic
    rationale: "A capability breaking out with its own brand identity is an architecture violation; the monolithic model is a hard constraint every downstream verbal framework inherits"
  - artefact-name: "Shared name family — capabilities named descriptively under the masterbrand"
    tag: logic
    rationale: "Independent-naming a capability contradicts the architecture; this is the reference point for detecting future naming drift"
  - artefact-name: "New name foregrounds the section primitive"
    tag: logic
    rationale: "Section is the load-bearing mental model the brand sells to users; a name that buries it fails the brand's central claim"
  - artefact-name: "Name sheds WordPress-centricity — service-over-substrate (ACF-inverse)"
    tag: treatment
    rationale: "A strong lean, but the naming session holds flexibility on how much WordPress legibility survives in the final name"
  - artefact-name: "One voice, many tones"
    tag: logic
    rationale: "Multiple voices across audience tiers would fracture the single-brand identity; tone variation within the one voice is the flexible part"
provenance-citations:
  - foundation-section: "Positioning statement"
  - foundation-section: "Audience"
  - foundation-section: "The three words"
  - foundation-section: "Brand purpose"
session-retrospective-notes: "Name-replacement is the live thread: 'WP Component Editor' fights the section-centric app language. The naming session inherits a firm brief — foreground section, name the service not the WordPress substrate (ACF-inverse move), shared name family under one masterbrand. Open sub-question carried forward: how much WordPress legibility, if any, survives in the name. The architecture itself is settled and was decided deliberately in-session rather than inherited as a default."
re-entry-markers: null
```
