# Session: terminology-bank — wp-component-editor — v1

This session built SEK's managed lexical taxonomy, extending the vocabulary row from voice-system into an operational four-column bank (preferred, banned, synonyms, disambiguation). The maker pointed to the product's own features-summary.md as the best source for the real vocabulary, so the bank is grounded in the product's actual language rather than in abstraction. The session's headline outcome is the explicit retirement of "component" in favour of "section" across all brand surfaces, with the code identifiers left as technical legacy pending a planned rename pass.

## preferred-terms

Section wins as the canonical core term without contest: it is the load-bearing primitive SEK makes first-class in WordPress's grammar, and it is the reason the "Component Editor" name has to go. Around that centre, the product vocabulary locked cleanly from features-summary.md. A section is the instance placed on a page; a section type is its kind, defined in a YAML file, paralleling the field / field type distinction the maker confirmed (a field is the instance of a field type). Config is the preferred word for the YAML source of truth, co-located with templates in the theme. Handle is the section-type identifier that maps to a Blade template. Lost values names the preserved orphan data (surfaced in the UI as "Inactive Fields"). Reconciliation names the on-mount process that re-shapes stored data to match the current config. Global section names the premium reusable bundle.

Two decisions carried real weight. First, "component" is retired in all brand, product-UI, marketing, and documentation language: section is canonical everywhere a customer or reader encounters the product. The maker has not yet transitioned the codebase and plans a pass to swap wce to sek and component to section, so the "component" and "wce" identifiers in filenames, hooks, and schemas are technical legacy rather than brand surface for now. Second, on content type versus post type, the maker chose post type as canonical: although they personally reach for "content type" from experience with designers and other CMSes, post type matches what WordPress developers already know, and deferring to the audience's native mental model wins. The verbs split by actor: the dev builds or defines a section type (via YAML and the wce CLI); the editor composes a page from sections and edits field values; author names the content-author role.

## banned-terms

The banned list extends voice-system's register bans with product-specific exclusions. Component is banned in brand language (the old name; it fights the section mental model and carries generic React/Vue associations). Block is banned as competitor-owned: it is Gutenberg's word, and using it activates the wrong mental model. Page builder is the most interesting ban because it is accurate but misleading: SEK does technically compose pages, but the maker noted it inverts the page-builder model by bounding options deliberately rather than offering the everything-drawer of Elementor, Bricks, or Beaver Builder, so "page builder" activates the permissive and performative category the brand positions against. Custom is banned outright: SEK has fields and field types, but there is no need for the word "custom" anywhere, and "custom fields" is ACF's owned frame. Content type is a soft ban in favour of post type. The voice-system register list (solution, seamless, frictionless, effortless, easy and simple as claims, powerful, robust, disrupt, revolutionary, innovative, smart, clever, and pain-amplifying or sales-pressure phrasing) carries forward.

## synonyms-guidance

Three near-equivalent sets were mapped to their contexts. The action verbs do not interchange across actor contexts: build and define belong to the dev defining a section type; compose belongs to the editor assembling a page; edit belongs to the editor changing field values; author names the content-author role. For the config concept, config is preferred in all contexts, schema appears only in the JSON-Schema-validation context, and definition is acceptable in documentation prose. For the core primitive, section is the default (the instance), and section type is used only when specifically discussing the kind or definition.

## disambiguation-notes

Five words carry a SEK-specific sense that an outsider or an AI model would misread without a note. Section reads generally as a vague part of a page, but in SEK it is a first-class, articulable unit of composition defined by a YAML config and a Blade template: the coined primitive. Reconciliation reads generally in an accounting or relationship sense, but in SEK it is the on-mount re-shaping of stored data to match the current config. Handle reads generally as a generic identifier, but in SEK it is the string id for a section type that maps to its Blade template, and is a likely new-hire confusion point. Lost values reads generally as permanent data loss, but in SEK it is the opposite: preserved, recoverable values for removed or renamed fields, the safety net, which is why the UI softens the label to "Inactive Fields." Global section reads generally as a CSS or scope "global," but in SEK it is a reusable named bundle of sections referenced across pages. The live component-to-section and wce-to-sek migration is itself a disambiguation the transition period needs, since the code and the brand language will diverge until the rename lands.

---

```yaml
questions-deployed:
  - id: core-concept-single-correct-word
    lens: preferred-terms
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "section wins uncontested; anchored the whole bank; component retired in brand language"
  - id: new-hire-first-week-terminology-confusion
    lens: preferred-terms
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "handle, reconciliation, and the maker's own content-type drift are new-hire confusion candidates; post type chosen over content type"
  - id: competitor-owned-word-the-brand-avoids
    lens: banned-terms
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "block (Gutenberg-owned) and custom/custom fields (ACF-owned) banned"
  - id: misleading-accurate-word
    lens: banned-terms
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "page builder banned: accurate but SEK inverts the model by bounding options, so the word activates the permissive/performative category SEK positions against"
  - id: context-dependent-synonym-usage
    lens: synonyms-guidance
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "build/define (dev) vs compose/edit (editor) vs author (role); config/schema/definition by context"
  - id: brand-specific-semantic-drift
    lens: disambiguation-notes
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "section, reconciliation, handle, lost values, global section each carry a SEK-specific sense; the component->section code migration is itself a transitional disambiguation"
lenses-touched:
  - preferred-terms
  - banned-terms
  - synonyms-guidance
  - disambiguation-notes
logic-treatment-tags:
  - artefact-name: "'section' canonical; 'component' retired in all brand/product/UI/marketing/docs language"
    tag: logic
    rationale: "The core rename decision; component fights the section mental model and carries generic/foreign associations"
  - artefact-name: "Preferred-term set (section, section type, field, field type, config, post type, handle, lost values, reconciliation, global section; verbs build/define, compose/edit, author)"
    tag: logic
    rationale: "Canonical terms an editor or AI applies without interpretation; post type chosen over content type for WP-native audience fit"
  - artefact-name: "Banned terms (component, block, page builder, custom/custom fields, content type, plus the voice-system register list)"
    tag: logic
    rationale: "Hard exclusions with documented reasons: retired-in-brand, competitor-owned, accurate-but-misleading, register"
  - artefact-name: "Synonyms-guidance context rules (build/compose/edit/author; config/schema/definition; section/section-type)"
    tag: logic
    rationale: "Context-mapped usage rules that convert implicit writer knowledge into explicit constraints"
  - artefact-name: "Disambiguation notes for section, reconciliation, handle, lost values, global section"
    tag: logic
    rationale: "The brand-specific senses that must travel correctly to outsiders and AI models"
  - artefact-name: "Code identifiers (wp-component-editor, wce, component) are technical legacy pending a planned SEK/section rename pass"
    tag: treatment
    rationale: "A transitional state; resolves when the rename lands, at which point code and brand language re-converge"
provenance-citations:
  - foundation-section: "Positioning statement"
  - foundation-section: "Core message"
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "Terminology bank built from the foundation plus the product's own features-summary.md (the source the maker pointed to). Preferred terms: section / section type / field / field type / config / post type / handle / lost values / reconciliation / global section, with distinct dev vs editor verbs (build-define vs compose-edit-author). Headline decision: 'section' is canonical and 'component' is retired in all brand/product/UI/marketing/docs language, though code identifiers (wp-component-editor, wce, component) remain technical legacy pending a planned SEK/section rename pass. 'post type' wins over the maker's personal 'content type' habit (WP-native beats designer-CMS habit). Banned: component, block, page builder (accurate but activates the permissive/performative category SEK works against by bounding options), custom/custom fields (ACF frame), content type. Disambiguation notes capture the SEK-specific senses of section, reconciliation, handle, lost values, global section. Downstream: do-dont-pairs draws the preferred/banned inventory; ai-voice embeds the bank in voice.yaml."
re-entry-markers: null
```
