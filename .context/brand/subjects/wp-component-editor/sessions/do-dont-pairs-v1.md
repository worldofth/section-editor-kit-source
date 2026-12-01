# Session: do-dont-pairs — wp-component-editor — v1

This session operationalised the voice-system Voice Chart and the terminology-bank taxonomy into thirteen side-by-side on-brand and off-brand copy pairs, structured as JSON-emittable data. Because SEK is pre-launch and has no rewriting history to mine, the pairs were drafted from the accumulated voice and terminology decisions and vetted by the maker for plausibility and voice-alignment rather than extracted from existing copy. The set passed the plausible-Don't discipline throughout: the maker confirmed the off-brand versions read like generic app and plugin marketing, and reacted viscerally to the P7 support Don't ("we apologize for the inconvenience"), which is exactly the diagnostic response a good Don't should provoke.

## pair-inventory

Thirteen pairs were authored in two generative batches plus a gap-filling batch, each holding a plausible Don't against an on-brand Do. The Don'ts are the failures a capable writer without SEK context would genuinely produce (industry-standard plugin marketing, canned support language, blocking-validation warnings), so the pairs teach by contrast rather than by exaggeration. All Do versions were authored dash-free, honouring the no-em-dash rule established in voice-system. The full structured set is embedded below in the json-structure section.

## principle-coverage

The pair set spans all six target contexts: marketing (five pairs, over-indexed deliberately as a primary channel), UI (two), docs (two), support (two), error (one), and onboarding (one). After the first batch of six, a context tally showed marketing, error, UI, and onboarding represented but support and docs absent, and the safe-to-fail, custom-fields-ban, and KISS/not-clever principles undemonstrated; batch two steered into those gaps, and a final pair each for docs and support thickened the two thinnest contexts. The principles and terminology rules demonstrated include the bans on solution, page builder, component, block, custom fields, powerful, easy, revolutionize, innovative, leverage, cutting-edge, and seamless; the three-beat structure; specificity over abstraction; the caregiver-under-pressure error stance; warm-as-equipping over hype; support that equips toward action; precise docs that state the mechanism plainly; safe-to-fail; bounded-options over the everything-drawer; and the principle that hype is the reader's reaction to comprehension rather than something the brand manufactures.

## json-structure

Each pair carries the metadata required for a well-formed rules.json entry: id, context, dont, do, principle, and tags. The new-copywriter test was applied at close and passed across all six contexts: a writer who had read only these pairs, without the voice-system document or the terminology bank, would make well-aligned SEK decisions. Two pairs are grounded in real product behaviour rather than aspiration: P10 (safe-to-fail) reflects the actual non-blocking validation feature, and P13 (don't-lose-value) reflects the actual lost-values recovery feature, so the Do versions describe what the product genuinely does.

```json
[
  {"id": "ddp-01", "context": "marketing", "dont": "SEK is the complete solution for managing content sections in WordPress.", "do": "SEK is a section system for WordPress. Define your sections once, in version-controlled config, and the meaning survives every handover.", "principle": "systems-to-empower, not solutions-to-pain", "tags": ["banned:solution", "concept:systems-to-empower"]},
  {"id": "ddp-02", "context": "marketing", "dont": "A powerful drag-and-drop page builder that gives your editors unlimited freedom.", "do": "SEK gives editors a bounded set of sections the developer designed on purpose. Fewer options, chosen with intent, so the page stays coherent.", "principle": "bounded-options over the everything-drawer", "tags": ["banned:page-builder", "banned:powerful", "concept:bounded-options"]},
  {"id": "ddp-03", "context": "error", "dont": "Error: schema validation failed. Content may be affected.", "do": "This section's config changed since you last edited it. Here's what changed and what it means for your content. Nothing is lost: choose how to reconcile.", "principle": "own it, protect the work, equip the recovery", "tags": ["tone:error", "principle:protect-and-equip", "term:reconciliation"]},
  {"id": "ddp-04", "context": "marketing", "dont": "SEK's advanced architecture ensures your content is always safe and future-proof.", "do": "Section config lives in version control, next to your code. That's how the meaning you built in survives the next handover.", "principle": "specificity over abstraction; the three-beat; no unearned hype", "tags": ["principle:specificity-over-abstraction", "principle:three-beat"]},
  {"id": "ddp-05", "context": "ui", "dont": "Add a component (or: Add a block)", "do": "Add a section", "principle": "preferred-term section", "tags": ["term:section", "banned:component", "banned:block"]},
  {"id": "ddp-06", "context": "onboarding", "dont": "Welcome! Get ready to build amazing pages in minutes, it's incredibly easy!", "do": "Welcome. SEK works in sections: reusable units you define once and compose into pages. Here's the full set you'll be working with, so you can see the whole shape up front.", "principle": "warm-as-equipping, all-options-on-display", "tags": ["tone:onboarding", "banned:easy", "principle:equip-not-hype"]},
  {"id": "ddp-07", "context": "support", "dont": "We apologize for the inconvenience. Our team is looking into your issue and will get back to you as soon as possible.", "do": "Thanks for flagging this. Here's what's happening, and one thing you can try right now while we look into it: [step]. If that doesn't clear it, reply here and we'll dig in together.", "principle": "support equips toward action, not passive reassurance", "tags": ["tone:support", "principle:equip-toward-action"]},
  {"id": "ddp-08", "context": "docs", "dont": "Leverage our cutting-edge reconciliation engine to seamlessly synchronize your data models.", "do": "When the editor loads a page, reconciliation re-shapes stored data to match the current config: missing fields get defaults, removed fields move to lost values, renamed sections run their migration rules. That's why a config change never breaks a saved page.", "principle": "jargon that points precisely; the mechanism stated plainly; not clever", "tags": ["tone:docs", "term:reconciliation", "banned:leverage", "banned:cutting-edge", "banned:seamless"]},
  {"id": "ddp-09", "context": "marketing", "dont": "SEK is a powerful custom fields plugin that makes managing custom fields easy.", "do": "SEK makes sections first-class in WordPress. Fields live inside sections, so you compose meaningful units instead of wiring up loose fields.", "principle": "section-primitive framing, not the ACF custom-fields frame", "tags": ["banned:custom-fields", "banned:powerful", "banned:easy", "term:section"]},
  {"id": "ddp-10", "context": "ui", "dont": "Warning: incomplete sections cannot be saved. Fill in all required fields before continuing.", "do": "You can save this section half-finished. Required fields are flagged so you know what's left, but nothing blocks a draft. You're safe to come back to it.", "principle": "guardrails that catch you, not walls that stop you (safe-to-fail)", "tags": ["principle:safe-to-fail", "tone:ui", "feature:non-blocking-validation"]},
  {"id": "ddp-11", "context": "marketing", "dont": "Revolutionize your workflow with the most innovative section editor ever built!", "do": "Sections you define once, in config that lives in git: reviewable in a pull request, portable across sites, impossible to lose to database drift.", "principle": "hype is the reader's reaction to what's offered, never brand-manufactured", "tags": ["banned:revolutionize", "banned:innovative", "principle:hype-is-readers"]},
  {"id": "ddp-12", "context": "docs", "dont": "In order to get started with defining your own sections, you'll first need to understand a few important concepts about how the system works before we can begin.", "do": "A section is a YAML file plus a Blade template. Define the fields in the YAML, render them in the template. That's the whole model.", "principle": "claim first, cut preamble; concrete over abstract", "tags": ["tone:docs", "principle:claim-first", "principle:cut-preamble"]},
  {"id": "ddp-13", "context": "support", "dont": "Unfortunately, if you deleted the field, that data is gone. You'll need to re-enter it manually.", "do": "Good news: that data isn't gone. When a field is removed, its value moves to Inactive Fields (lost values). Re-add the field and the value comes back automatically. Here's where to find it: [path].", "principle": "the don't-lose-value promise made concrete; equip the recovery", "tags": ["tone:support", "term:lost-values", "principle:protect-and-equip", "feature:lost-values-recovery"]}
]
```

---

```yaml
questions-deployed:
  - id: plausible-dont-not-cartoon-bad
    lens: pair-inventory
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Maker confirmed the Don'ts read like generic app/plugin marketing; P7 support Don't drew a visceral reaction, validating the plausibility discipline"
  - id: existing-copy-pair-extraction
    lens: pair-inventory
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Adapted for pre-launch: pairs forward-authored from the Voice Chart and term bank rather than extracted from rewriting history"
  - id: voice-principle-coverage-gap-check
    lens: principle-coverage
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "After batch one, support/docs contexts and safe-to-fail/custom-fields/KISS principles were unrepresented; batch two steered into those gaps"
  - id: pair-coverage-after-five
    lens: principle-coverage
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Context tally after batch one: marketing over-indexed, support and docs absent; corrected in subsequent batches"
  - id: json-structure-pair-tagging
    lens: json-structure
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Each pair tagged with id, context, dont, do, principle, tags; two pairs tagged to real product features (non-blocking validation, lost-values recovery)"
  - id: new-copywriter-test
    lens: json-structure
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Passed across all six contexts after thickening docs and support to two pairs each"
lenses-touched:
  - pair-inventory
  - principle-coverage
  - json-structure
logic-treatment-tags:
  - artefact-name: "The 13-pair Do/Don't set as canonical on-brand/off-brand exemplars"
    tag: logic
    rationale: "The on-brand Do versions are the reference outputs AI eval and editor training must match; the rules.json source for the synthesis bundle"
  - artefact-name: "Plausible-Don't discipline"
    tag: logic
    rationale: "Don'ts must be realistic failures a capable writer would produce, not cartoons; the integrity rule that makes the set a valid training and eval artefact"
  - artefact-name: "Product-grounded pairs (P10 safe-to-fail = non-blocking validation; P13 don't-lose-value = lost-values recovery)"
    tag: logic
    rationale: "These Do versions describe actual product behaviour rather than aspiration, so they hold as both copy exemplars and feature truth"
  - artefact-name: "The set is extensible and its context distribution (marketing-weighted) is adjustable"
    tag: treatment
    rationale: "A living reference rather than a closed exhaustive set; coverage balance can shift as new contexts and real copy emerge"
provenance-citations:
  - foundation-section: "Core message"
  - foundation-section: "Positioning statement"
  - foundation-section: "The three words"
  - foundation-section: "Audience"
session-retrospective-notes: "13 do/don't pairs authored (past the 10 minimum), operationalising voice-system + terminology-bank. Contexts: marketing x5, UI x2, docs x2, support x2, error x1, onboarding x1 (marketing over-indexed as a primary channel; all six contexts covered). SEK being pre-launch, pairs were drafted from the Voice Chart and term bank and vetted by the maker rather than extracted from rewriting history. The plausible-Don't discipline held: the maker confirmed the Don'ts read like generic app/plugin marketing (P7's 'we apologize for the inconvenience' drew a visceral reaction), so the brand stands out by contrast. Two pairs are grounded in real product behaviour (P10 safe-to-fail = non-blocking validation; P13 don't-lose-value = lost-values recovery). Downstream: the set is the rules.json source for the synthesis bundle and the eval-fixture source for ai-voice. All Dos authored dash-free per the no-em-dash rule."
re-entry-markers: null
```
