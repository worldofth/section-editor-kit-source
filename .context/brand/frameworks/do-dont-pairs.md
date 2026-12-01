# Do/Don't Pairs

## Purpose

Do/Don't Pairs operationalises the voice-system and terminology-bank outputs into a minimum of ten side-by-side on-brand and off-brand copy examples, structured as JSON-emittable data. Each pair consists of a Don't (off-brand copy that is plausible enough that someone would write it) and a Do (the on-brand rewrite), paired with the voice principle or terminology rule it demonstrates and the context in which the pair applies (UI string, marketing headline, support message, onboarding copy, error message, etc.). The framework's role is evaluative as much as creative: the pairs function as eval fixtures for AI agents, as training examples for editors new to the brand, and as the clearest possible evidence of whether the voice-system and terminology-bank decisions hold under real-world copy conditions. Do-dont-pairs feeds directly into ai-voice's eval-case-design lens, where the pairs become on-brand/off-brand expected outputs for AI content evaluation.

The framework derives from microcopy and content-design practice rather than a single canonical author. Kinneret Yifrah's *Microcopy: The Complete Guide* (2017) established the before-and-after rewrite as the primary teaching format for microcopy — showing the off-brand version first because the failure mode is more diagnostic than the success. IBM Carbon's content guidelines and Mailchimp's Voice and Tone guide both use the side-by-side pair format as their primary voice-documentation mechanism, and their public examples have made the pattern industry-standard. The JSON-emittable data structure is a brand-framework extension: by structuring each pair as `{context, dont, do, principle, category}`, the pairs become consumable by the synthesis route's `rules.json` output and by the AI agent prompts that must enforce voice consistency at scale.

## Coverage map

- `pair-inventory` — the full set of on-brand/off-brand pairs, each tagged by context (UI, marketing, support, onboarding, error), by the voice principle it demonstrates, and by the terminology-bank entry it applies if applicable
- `principle-coverage` — which voice-system dimensions and terminology-bank categories each pair covers; the coverage map ensures the pair set is representative rather than clustered around one or two comfortable principles
- `json-structure` — the structured data representation of each pair: `{id, context, dont, do, principle, tags}` ready for emission as rules.json in the synthesis bundle

## Facilitator notes

Do/Don't Pairs sessions typically move quickly once the first two or three pairs are written — subjects find the concrete before-and-after format more engaging than abstract voice principles, and the pairs often reveal nuances in the voice-system and terminology-bank decisions that weren't visible in the abstract. The most common failure mode is pairing an obviously terrible Don't against a strong Do: the Don't should be plausible, something a capable writer without brand context might produce, not a cartoon of bad writing. The facilitator should push subjects to aim for pairs where both versions are defensible as English prose, with the Do version winning on voice-alignment rather than on basic quality. Coverage-map tracking matters here: after five or six pairs, check which voice-system lenses have been demonstrated and which are unrepresented, then steer the next pairs toward the gaps. A useful closing test: "Would a new copywriter who had only read these ten pairs — not the voice-system document — make better brand-aligned decisions?" If the answer is no, the pairs aren't doing their job.

When the subject is pre-launch and has no rewriting history to mine, draft the pairs from the accumulated voice-system and terminology-bank decisions and have the maker vet each Don't for plausibility instead of extracting pairs from real copy; expect medium confidence on the existing-copy extraction question, and flag the pair set for enrichment once real copy and real rewrites exist.

## Primary sources

- Kinneret Yifrah — "Microcopy: The Complete Guide" (2017, Nemala). Before-and-after rewrite format as primary teaching mechanism; the diagnostic value of showing the failure mode first.
- IBM Carbon Design System — "Content guidelines" (IBM, carbondesignsystem.com). Side-by-side Do/Don't pair format as voice-documentation standard; structured content principles with worked examples.
- Mailchimp — "Voice and Tone" style guide (Mailchimp, styleguide.mailchimp.com). The Do/Don't pair format at operational brand-documentation scale; context-sensitive voice examples across email, UI, and marketing surfaces.
- Nicole Fenton and Kate Kiefer Lee — "Nicely Said: Writing for the Web with Style and Purpose" (2014, New Riders). Content-voice principles applied to web copy; before-and-after rewriting as an editorial practice.

---

*Change log: 2026-07-02 — Facilitator notes: added the pre-launch adaptation (draft pairs from voice-system and terminology-bank decisions with maker plausibility-vetting when no rewriting history exists; expect medium confidence on existing-copy extraction; flag the pair set for post-launch enrichment). Evidence: verbal-category retrospective for subject wp-component-editor; sessions do-dont-pairs-v1 and voice-system-v1.*
