# Frontend future plans

A new framework, sibling to praxis / brand / discovery — not part of praxis. It's less about generation (like praxis) and more about exploration and prototyping: getting direction and variations on frontend sections/components, grounded in what brand + discovery + design have already captured.

## Core shape
- **Spec per component.** Not page-level. Reusable, composable, granular.
- **Foundation-rooted.** Brand + discovery (and a design output) hand us the ground: colours, fonts, shape ideas, tokens — all already routed in earlier captured reasoning. We design *from* that ground, not from aesthetic guessing.
- **Staged process.** A skill to prototype wireframes first (structure / IA decisions), then styled-up versions (the visual layer). Keep those two stages separate instead of collapsing them into one pass.
- Exploration framework, not a generator: prototype potential sections, produce variations, get direction. Pull from brand, design, and relevant discovery docs.

## Whitelist over blacklist (the steering philosophy)
Came out of interrogating the taste-skill project (53k stars). Its whole payload is a ~1200-line blacklist of anti-AI-slop bans (no purple gradients, no default serifs, no beige-brass palette, no em-dashes...). It has to be a blacklist because it has *no foundation* — naming and forbidding the defaults is the only steering it has.

We're building the ground, so we get to be the opposite:
- **Generation is whitelist-only, foundation-derived.** Positive specifics. A specific-enough positive spec already excludes the slop without naming it ("the palette is these three tokens, used this way" has already banned beige-brass). A whitelist is a *generative/convergent* constraint — it closes the space toward an intent and answers the infinite unspecified cases. A blacklist is *subtractive/divergent* — never complete, and each entry only prunes one bad point.
- Blacklists also bloat the generation context with "what not to do" of unclear long-term value, and they decay — taste-skill's bans are indexed to *current* model pathology. Craft principles don't decay like that. We come at this from an agency/craft vantage, not an AI-introspective one.

### Where negative knowledge still earns a place
Some of taste-skill's bans aren't design doctrine — they're **renderer pathology**: fake-screenshot divs, eyebrow-on-every-section, broken scroll triggers, white-on-white buttons, wrapped CTAs. A whitelist can't express these because they're orthogonal to brand intent. Plus a tiny set of universal floors (contrast, reduced-motion).

This residual:
- stays **minimal**, scoped to renderer pathology + a11y floors only;
- expressed **positively** where possible ("maintain one radius system" not "don't mix radii");
- lives in a **post-hoc eval gate, never in the generation prompt** — generate from the positive spec, then a thin mechanical checker runs after (counts, contrast, greps). Zero generation-context cost. It's QA, not the brief.
- This eval gate doubles as the generator + evaluator pattern we've wanted for visual/UX work (review-fix lands things assumed-correct and they stay broken).

## Art direction as a discovered, narrowing thing
Tokens (colour/font/shape) don't capture compositional **posture** — restrained↔maximalist, still↔kinetic, sparse↔dense, where the eye lands, how sections relate. An art director reads that off the brand even when the guideline only hands over palette + type. (taste-skill approximates this with three "dials" but guesses them from vibe words — we'd derive posture from the foundation instead.)

Key insight: **posture is something you find as you explore, not something you dictate up front.**

So the loop:
- During frontend discovery / prototyping, **capture the *why*** — the reasons we chose particular designs and compositions, not just the output.
- Feed those reasons back into future discovery, so we get a **narrowing effect** as we explore — each component sharpens the compositional language for the next.
- But keep the ability to **think outside those boxes** — deliberately introduce tension against the narrowing language so it doesn't ossify into a template. The narrowing gives coherence; the tension keeps it alive.
- Net: a compositional language that accretes the same way discovery accretes understanding — convergent over time, but with room to push against itself.

## (moved from praxis-future-plans)

### create ux/ui framework
look at claude chat for more details, uses the output from discovery framework

### create frontend exploration framework
this is to explore and prototype potential frontend sections based on previous framework outputs like brand, design and maybe of relevant discovery docs.
it's less about generation like praxis and more about prototyping designs to get some direction and variations on existing sections.
