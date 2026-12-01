# Session: components-and-rules — wp-component-editor — v1

This was the sixth and final System-category session — and the final framework of the entire 24-framework corpus. It closed the composition layer by producing the per-component metadata set: brandWeight-tagged entries with do/don't rules as structured JSON, every rule citing the principle it enforces. The session recruited do-dont-pairs-v1 (the 13-pair voice set, several pairs already component-shaped), distilled-principles-v1 (the preamble and four Logic principles), and fixed-vs-variable-decomposition-v1 (the I1–I7 invariants and V1–V7 parameters, whose cold-accent permission turned out to have pre-sanctioned the lavender secondary added in the colour continuation). The inventory was grounded in the real codebase rather than a hypothetical catalogue — the React `src/components/` tree and, at the subject's prompting, the two PHP plugins' admin surfaces, which produced two live terminology work orders.

The session's most important finding was a correction from the subject: **"component" is banned as brand language, not as React vocabulary.** React components are organisms of the app; *sections* are units of data plus template ("a field group is a section with a template"). Renaming `ComponentCard` to `SectionCard` would smear the data concept across the UI layer and create exactly the confusion the terminology bank exists to prevent. The boundary mirrors the token-architecture precedent: **code identifiers are code surface; the ban governs brand surface.** `AddComponentButton` keeps its name; the label it renders says "Add a section" (ddp-05). This materially narrows the planned rename pass: `wce` → `sek` proceeds across code, but component→section applies only to user-facing strings.

## Component inventory

Five tiers, grounded in the codebase, with metadata attached at the *class* level so the deliverable stays maintainable: atoms are the `ui/` shadcn-derived primitives (~25); molecules are the **field class** (~30 types as variants: ImageField, LinkField, GalleryField, …) plus the FieldRenderer machinery; organisms are the editor surfaces (ComponentCard, ComponentSelectorModal, EditorToolbar, HistoryPanel, InactiveFieldsPanel, PreviewPanel, SourceView, clipboard and tabs); recipes are the composed screens (config editor, page editor) **plus the PHP-rendered wp-admin pages** across the free and pro plugins (Sections, Content Types, config-editor setup, Section Usage, Mass Migration, Global Sections, and dynamic config pages) — the Bitter-title surfaces typography sanctioned, currently unstyled stock WP admin.

Two terminology violations found live in the PHP page titles, recorded as work orders: **"Content Types" → "Post Types"** (banned term; canonical is post type) and **"WCE Config Editor Setup" → SEK naming**. These are brand-surface strings and do change, unlike the React identifiers.

## BrandWeight tags

The three-value vocabulary applied: **substrate** (structural, brand-neutral, must not flex — skeleton, tooltip, renderer machinery), **functional** (the bulk: the quiet field — warm neutrals, 2–4px radii, `sm` Manrope, motion at return/short tiers), **expressive** (carries the brand most actively, conforms most tightly to the Logic set). The session's defining assignment: **the expressive tier of this brand is the caregiver moments** — SaveValidator (safe-to-fail), InactiveFieldsPanel (lost values), the reconciliation surfaces, toasts, empty states and onboarding, plus the primary pill button — the surfaces where the voice pairs (ddp-03/10/13), the lavender highlights, and the ceremony animations converge. The daily working surface stays functional; the brand concentrates where the user is caught, equipped, or welcomed. One boundary held under temptation: even at expressive moments inside the React app, **Manrope only** — the no-Bitter-in-app rule survives its hardest test cases (empty states, onboarding). PHP admin page *titles* are expressive (Bitter 500); their bodies are functional.

## Do/don't pairs — the generated metadata set

The generation contract: I1–I7 and the global fences carry verbatim as inherited rules; component-shaped voice pairs attach directly; token fences derive into per-component don'ts; component-specific rules were authored fresh where no upstream source states them (selector-modal wayfinding, preview-panel chrome recession, history-panel calm). **Every `dont` cites at least one principle id** from the established vocabularies (I1–I7, V1–V7, P1–P4 + preamble, ddp-01–13, named Logic tags from session artefacts) — a rule that cannot name its principle does not enter the set.

```json
{
  "globalRules": {
    "inherits": ["I1", "I2", "I3", "I4", "I5", "I6", "I7"],
    "fences": [
      {"rule": "Only semantic and component tokens compile to Tailwind utilities; primitives are unreachable", "principle": ["token-architecture"]},
      {"rule": "WCAG AA floor, zero exceptions; tones move instead", "principle": ["colour-system"]},
      {"rule": "Manrope only inside the React app; Bitter only on PHP admin page titles", "principle": ["typography-system"]},
      {"rule": "Icons enter only through src/lib/iconRegistry.ts", "principle": ["imagery-iconography"]},
      {"rule": "Radius vocabulary is 0 / 2 / 4 / pill; no middle band exists", "principle": ["V1", "spacing-shape-motion"]},
      {"rule": "Motion uses the committed ladder (250/400/1000/1500ms; ease-out family; staggers 25-150ms); reduced-motion collapses durations to 1ms with events preserved", "principle": ["spacing-shape-motion", "I7"]}
    ]
  },
  "components": [
    {"id": "tooltip", "tier": "atom", "brandWeight": "substrate", "role": "Positioning utility",
     "rules": [{"do": "Plain text, xs size, near-instant", "dont": "Carry brand voice or delay the user", "principle": ["I1"]}]},
    {"id": "skeleton", "tier": "atom", "brandWeight": "substrate", "role": "Loading placeholder",
     "rules": [{"do": "Static or single subtle fade", "dont": "Shimmer or pulse in a loop — idle motion is ambient noise", "principle": ["I2", "sensorial-coherence"]}]},
    {"id": "field-machinery", "tier": "molecule", "brandWeight": "substrate", "role": "FieldRenderer, error boundaries, InputAdornment, hidden inputs",
     "rules": [{"do": "Stay invisible; fail into FieldErrors gracefully", "dont": "Surface machinery states to the user", "principle": ["I1"]}]},
    {"id": "form-control", "tier": "atom", "brandWeight": "functional", "role": "input, textarea, select, checkbox, switch, radio, slider, combobox",
     "rules": [
       {"do": "2px radius, sm Manrope, warm neutral chrome", "dont": "Round past radius-xs or introduce cool greys", "principle": ["V1", "I4"]},
       {"do": "Focus ring in the lavender secondary", "dont": "Green focus rings — the identity colour is not a state colour", "principle": ["colour-system", "I2"]}]},
    {"id": "button", "tier": "atom", "brandWeight": "expressive", "role": "The pill CTA — the shape-channel moment",
     "rules": [
       {"do": "Pill radius on the primary action; one primary per surface", "dont": "Pill secondary/ghost buttons or multiple competing primaries", "principle": ["V1", "I2"]},
       {"do": "Manrope 600 labels; verb-led, term-bank clean", "dont": "Banned terms in CTAs (powerful, easy, solution)", "principle": ["do-dont-pairs", "terminology-bank"]},
       {"do": "Destructive variant sits neutral/outline until hover-confirm", "dont": "Ambient red destructive buttons", "principle": ["I2", "colour-system"]}]},
    {"id": "dialog-popover", "tier": "atom", "brandWeight": "functional", "role": "Overlay surfaces",
     "rules": [
       {"do": "4px radius, concentric-corner internals, arrival ceremony (mid tier), quick return", "dont": "Value-matched nested radii or symmetric in/out timing", "principle": ["V1", "sensorial-coherence"]},
       {"do": "Dismissible always; interruptible entrances", "dont": "Animations the user must wait out", "principle": ["I5", "I7"]}]},
    {"id": "tabs-toggles-accordion", "tier": "atom", "brandWeight": "functional", "role": "Selection and disclosure controls",
     "rules": [{"do": "State changes at return-tier speed", "dont": "Ceremony on high-frequency interactions", "principle": ["sensorial-coherence"]}]},
    {"id": "date-time-controls", "tier": "atom", "brandWeight": "functional", "role": "calendar, time-picker, date-range",
     "rules": [{"do": "Inherit form-control chrome exactly", "dont": "Custom chrome for complex controls", "principle": ["I3"]}]},
    {"id": "toast", "tier": "atom", "brandWeight": "expressive", "role": "sonner — the voice at its most conversational",
     "rules": [
       {"do": "Claim first: what happened, then what to do", "dont": "Passive apology openers (we apologize for the inconvenience)", "principle": ["ddp-07", "voice-system"]},
       {"do": "Info toasts in lavender; error red only for consequence", "dont": "Warning-amber for routine info", "principle": ["colour-system", "I6"]}]},
    {"id": "field", "tier": "molecule", "brandWeight": "functional", "role": "The ~30 field types as variants of one class",
     "rules": [
       {"do": "Label sm/600, helper xs muted, whitespace does the grouping", "dont": "Boxes-within-boxes where a gap would group", "principle": ["P2", "aaker-visual-bridge"]},
       {"do": "Flag required fields while allowing half-finished saves", "dont": "Blocking validation walls", "principle": ["ddp-10", "I5"]},
       {"do": "Demo/example imagery from the material-warmth register", "dont": "Stock-photo placeholder content", "principle": ["imagery-iconography"]}]},
    {"id": "section-card", "tier": "organism", "brandWeight": "functional", "role": "ComponentCard — the section's working surface",
     "rules": [
       {"do": "Border + 4px radius grouping; nested children inset one shade darker", "dont": "Shadow-heavy elevation or accent-coloured card chrome", "principle": ["P1", "V1"]},
       {"do": "Keep the section graspable in one window where content allows", "dont": "Unbounded sprawl without grouping", "principle": ["V4", "I5"]}]},
    {"id": "section-selector-modal", "tier": "organism", "brandWeight": "functional", "role": "ComponentSelectorModal — bounded choice",
     "rules": [
       {"do": "Categories + search; the full set visible and finite", "dont": "Option-flood or infinite-scroll galleries", "principle": ["ddp-02", "RG:wayfinding"]},
       {"do": "Label the action Add a section", "dont": "Add a component / Add a block", "principle": ["ddp-05"]}]},
    {"id": "editor-toolbar", "tier": "organism", "brandWeight": "functional", "role": "EditorToolbar",
     "rules": [{"do": "Icons only where they accelerate recognition; registry-only", "dont": "Icon-per-item by default", "principle": ["imagery-iconography", "I2"]}]},
    {"id": "history-panel", "tier": "organism", "brandWeight": "functional", "role": "HistoryPanel — the calm record",
     "rules": [{"do": "Matter-of-fact change listing; recovery always visible", "dont": "Alarmist diff framing", "principle": ["ddp-13", "voice-system"]}]},
    {"id": "preview-panel", "tier": "organism", "brandWeight": "functional", "role": "PreviewPanel — I1's sharpest test",
     "rules": [{"do": "Chrome recedes to near-nothing around the user's rendered content", "dont": "Editor chrome competing with the preview", "principle": ["I1", "P1"]}]},
    {"id": "source-view", "tier": "organism", "brandWeight": "functional", "role": "SourceView — the code register",
     "rules": [{"do": "Roboto Mono, exact casing, sm block size", "dont": "Prose-face code or decorated syntax chrome", "principle": ["typography-system", "voice-system"]}]},
    {"id": "workspace-tabs", "tier": "organism", "brandWeight": "functional", "role": "ClipboardTab, GlobalSectionsTab, GreyedOutTab",
     "rules": [{"do": "The user always knows which context they are in", "dont": "Ambiguous tab states or unlabelled contexts", "principle": ["RG:wayfinding"]}]},
    {"id": "save-validator", "tier": "organism", "brandWeight": "expressive", "role": "Non-blocking validation — the safe-to-fail moment",
     "rules": [
       {"do": "Flag whats left while permitting the save; you are safe to come back", "dont": "Block saving or shame incompleteness", "principle": ["ddp-10", "I2"]},
       {"do": "Lavender/neutral flags for incomplete; red only for consequence", "dont": "Error-red for unfinished work", "principle": ["colour-system"]}]},
    {"id": "inactive-fields-panel", "tier": "organism", "brandWeight": "expressive", "role": "Lost-values recovery — the dont-lose-value promise made visible",
     "rules": [
       {"do": "Lead with recovery: the value is safe and returns with the field", "dont": "Frame removed fields as errors or lost data", "principle": ["ddp-13", "I2"]},
       {"do": "Canonical terms: lost values, inactive fields", "dont": "Synonyms (orphaned data, stale fields)", "principle": ["terminology-bank"]}]},
    {"id": "reconciliation-surfaces", "tier": "organism", "brandWeight": "expressive", "role": "Config-change reconciliation — the signature caregiver interaction",
     "rules": [
       {"do": "State what changed, what it means, and the choices; nothing is lost", "dont": "Raw schema-validation errors surfaced to the editor", "principle": ["ddp-03", "voice-system"]},
       {"do": "Arrival ceremony earned here: mid-tier ease with stagger", "dont": "Instant jarring state swaps at the moment of highest user anxiety", "principle": ["sensorial-coherence"]}]},
    {"id": "empty-states-onboarding", "tier": "organism", "brandWeight": "expressive", "role": "First-contact surfaces",
     "rules": [
       {"do": "Show the full shape up front so the learning cost is predictable; Manrope even here", "dont": "Hype welcomes (build amazing pages in minutes!) or in-app Bitter", "principle": ["ddp-06", "typography-system"]}]},
    {"id": "editor-screens", "tier": "recipe", "brandWeight": "functional", "role": "Config editor + page editor compositions",
     "rules": [{"do": "Density register ~40; wayfinding breadcrumbs; one primary action per screen", "dont": "Multiple competing CTAs or orientation-free depth", "principle": ["V4", "RG:wayfinding", "I2"]}]},
    {"id": "php-admin-pages", "tier": "recipe", "brandWeight": "functional", "role": "wp-admin dashboard pages (free + pro) — titles expressive",
     "rules": [
       {"do": "Bitter 500 page titles; bodies on the functional register", "dont": "Stock wp-admin defaults left unbranded", "principle": ["typography-system"]},
       {"do": "Term-bank-clean strings: Post Types, SEK", "dont": "Content Types, WCE", "principle": ["terminology-bank"]}]}
  ]
}
```

---

```yaml
questions-deployed:
  - id: component-inventory-scope-and-tiers
    lens: component-inventory
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject drew the code-vs-brand-surface boundary: component is banned as brand language, not React vocabulary — React identifiers keep their names, UI strings follow the term bank; the planned rename pass narrows accordingly. PHP admin surfaces added to the inventory at the subject's prompting"
  - id: brandweight-assignment-for-representative-component
    lens: brandweight-tags
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Caregiver moments confirmed as the expressive tier — SaveValidator, InactiveFieldsPanel, reconciliation, toasts, onboarding — where voice pairs, lavender highlights, and ceremony animation converge"
  - id: session-close-generation-carry-over-vs-component-specific
    lens: do-dont-pairs
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Carry-over split confirmed: I1-I7 and token fences inherit; component-shaped ddp pairs attach directly; wayfinding, chrome-recession, and calm-register rules authored fresh"
  - id: do-dont-pair-authoring-discipline
    lens: do-dont-pairs
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Principle-citation discipline confirmed: every dont cites at least one id from the established vocabularies; uncitable rules do not enter the set"
lenses-touched:
  - component-inventory
  - brandweight-tags
  - do-dont-pairs
logic-treatment-tags:
  - artefact-name: "Code-vs-brand-surface boundary: React identifiers keep component; UI strings follow the term bank"
    tag: logic
    rationale: "The subject's correction and the session's most important rule — renaming React internals would smear the section data concept across the UI layer; the ban governs brand surface only"
  - artefact-name: "BrandWeight assignments with the caregiver moments as the expressive tier"
    tag: logic
    rationale: "The brand concentrates where the user is caught, equipped, or welcomed; the daily working surface stays quiet"
  - artefact-name: "Principle-citation discipline — every dont names the principle it enforces"
    tag: logic
    rationale: "What keeps the generated JSON auditable rather than a pile of opinions"
  - artefact-name: "Class-level metadata (the field class with variants, not 80 per-file entries)"
    tag: logic
    rationale: "A per-file catalogue would rot immediately; the class level is where rules generalise"
  - artefact-name: "The generated metadata set as canonical component rules"
    tag: logic
    rationale: "The rules.json companion for the synthesis bundle; AI and reviewer alike enforce from it"
  - artefact-name: "The set is extensible; entries and rules may be added as components emerge"
    tag: treatment
    rationale: "A living reference, not a closed catalogue — same discipline as the ddp set"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
  - foundation-section: "Core message"
session-retrospective-notes: "Five carries: (1) THE CORPUS IS COMPLETE — 24 of 24 frameworks artefacted; System category closes with this session; category-retrospective for system is the next step, then synthesise-system. (2) PHP work orders: Content Types → Post Types and WCE → SEK in admin page titles; the admin pages are currently unbranded stock wp-admin and await the Bitter-title treatment. (3) The planned rename pass is narrowed by the code-vs-brand-surface boundary: wce→sek proceeds across code; component→section applies to user-facing strings only — facilitator memory corrected to match. (4) The demo-content image library task (material-warmth register) stands from imagery-iconography. (5) The shadcn animation rebrand and red-trash-icon fix are now expressed as enforceable component rules (skeleton, button, toast, dialog entries)."
re-entry-markers: null
```
