# Category Context: Messaging & Communication

## Frameworks in scope

The messaging category contains three frameworks. Each has a definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` (read at runtime for the per-framework facilitator notes section).

1. **storybrand** — Donald Miller's StoryBrand framework (character, problem, guide, plan, call-to-action, avoiding-failure, achieving-success). Maps marketing communication onto narrative structure: the customer is the hero, the brand is the guide, the product is the plan that resolves the customer's problem. Distinguishes failure-avoidance messaging from success-achievement messaging as two different motivational registers.

2. **value-proposition** — Alex Osterwalder's Value Proposition Canvas (customer profile: jobs/pains/gains; value map: products-and-services/pain-relievers/gain-creators). A structured fit model that maps what the customer is trying to do/avoid/achieve to what the offering provides. Often used to surface the gap between the offering's claimed value and the value the customer would actually recognise.

3. **three-word-brief-voice** — Three words that describe how the brand SOUNDS at its best (editorial register, tonal default, voice words used as a daily filter for written and spoken communication). Drawing on Lisa Welchman / Nielsen Norman Group voice-and-tone work and Ann Handley's "Everybody Writes" (2014) on consistent brand voice. Distinct from `three-word-brief` (positioning category) which asks what the brand IS. The deliberate split preserves the diagnostic distinction between the brand's character and its tonal default.

## Filtered framework registry

discovery-messaging loads `.context/discovery/frameworks/index.yaml`, filters to entries whose `category` equals `messaging`, and expects exactly three matches. If the filtered count is not three, flag the inconsistency.

## Default sequence rationale

A useful default sequence when all three are in scope is **storybrand → value-proposition → three-word-brief-voice**, because:

- Storybrand opens by sequencing the messaging into narrative form — the customer is the hero, the brand is the guide. This narrative spine grounds the messaging in the customer's journey rather than in the organisation's product features.
- Value-proposition then takes the narrative and structures it into a fit model: the storybrand's "problem" maps to the value-prop's "pains," the storybrand's "achieving-success" maps to "gains," and the offering's value-map articulates how the brand's plan addresses both. The two frameworks complement: storybrand provides the dramatic structure, value-proposition provides the analytical fit.
- Three-word-brief-voice closes by compressing the messaging tone into a daily filter for execution. The voice words honour what the storybrand-and-value-proposition surfaced about the customer's emotional context and the brand's role in that context.

This is a **default**, not a prescription. Subjects who already have a clear value-prop articulation may want to start with storybrand to test the narrative against the analytical fit; subjects with established voice may want to start with three-word-brief-voice and work backward through the structural frameworks.

## Trigger phrases for the description frontmatter

Suggested set:

- `"messaging"`, `"narrative"`, `"voice"`, `"tone"`, `"how we sound"`, `"copywriting"`
- `"storybrand"`, `"value proposition"`, `"value-prop"`, `"three-word voice"`
- `"run messaging session"`, `"continue messaging"`, `"run messaging discovery"`, `"start messaging session"`, `"discovery messaging"`

The phrase `"messaging"` alone is borderline-generic; the cluster of framework names plus the `discovery messaging` form provides discrimination.

## Per-framework facilitator-note seeds (flesh these out, do not paraphrase)

The generator should read each framework's definition file in full and let the facilitator-note paragraph emerge from the framework's distinctive texture.

**StoryBrand** seed: most common failure mode is positioning the brand as the hero rather than the guide — organisations naturally want to talk about themselves, but the StoryBrand discipline is that the customer is the hero and the brand is the guide who provides the plan; watch for hero-language slips ("we lead the industry" — guide-language is "we help leaders navigate the industry"); the avoiding-failure and achieving-success lenses are two distinct motivational registers and most messaging defaults too heavily to one — surface the balance question explicitly; the call-to-action lens benefits from distinguishing the direct call (book a call now) from the transitional call (read this guide first), since both belong in any complete narrative.

**Value Proposition** seed: the customer-profile and value-map sides of the canvas can drift into asymmetry — organisations often have rich value-map articulation but thin customer-profile articulation, or vice versa; symmetry is the diagnostic; the pains lens often produces only the obvious pains (the ones the offering already addresses) while missing the latent pains (the ones the customer has accepted as background) — push toward articulated-but-unspoken pains; the gain-creators lens can be confused with feature-listing — distinguish between "the offering does X" (feature) and "the offering enables the customer to achieve Y, which they value because Z" (gain-creator); recruits jobs-to-be-done at the customer-profile side and dunford-positioning at the value-map side.

**Three-Word Brief Voice** seed: the deliberate split from `three-word-brief` (positioning category) is a feature, not a redundancy — three-word-brief asks what the brand IS, three-word-brief-voice asks how the brand SOUNDS, and the consistency or tension between the two answers is itself a discovery output worth surfacing; the most common failure mode is using brand-character words ("bold, honest, pioneering") as voice words when the brand's actual editorial register is much narrower; the tonal-default lens benefits from sample-text exercises ("write this announcement in our voice; now write it in a competitor's voice; what changes?"); voice words should function as an editorial filter ("would I write this sentence with these three words on the desk?"); functions differently from storybrand (which provides narrative structure) and value-proposition (which provides analytical fit) — voice is the texture of execution rather than the structure or content of messaging.

## Notes on category-specific texture

Messaging conversations tend to **converge across two registers simultaneously** — the structural register (narrative, fit model) and the textural register (voice, tone). The Phase 3 per-framework loop should help the user distinguish what is being discovered at each register so the closing artefact captures both.

The IS-vs-SOUNDS split is the most subtle discipline in this category. The Per-Framework Facilitator Notes for three-word-brief-voice should explicitly reference the deliberate split, treat the consistency-or-tension between the two three-word answers as a diagnostic output, and warn against collapsing the two surfaces into a single answer. This matters because the natural temptation when running both is to harmonise them, but the discipline is to surface the gap.

The category recruits cross-references aggressively: storybrand recruits ideal-client and empathy-map for the customer-as-hero characterisation, value-proposition recruits jobs-to-be-done and dunford-positioning, three-word-brief-voice contrasts deliberately with three-word-brief in positioning. The Per-Framework Facilitator Notes should make these recruitment patterns visible.
