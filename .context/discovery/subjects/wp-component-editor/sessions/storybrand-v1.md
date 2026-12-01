# Session: storybrand — wp-component-editor — v1

This storybrand session opens the messaging category for the WP Component
Editor subject. The session was run with the **dev as hero** — specifically
the Roots/Sage agency dev with agency-distribution-care that positioning
named as best-fit segment — with the editor's well-served experience
positioned as one of the dev's gains rather than as a separate hero. The
protagonist choice matches the buyer/user split surfaced in audience's
held-open *protagonist-tier asymmetry* tension: the dev is the marketing-
surface audience and the buyer; the editor's experience routes through the
dev's stewardship rather than through an independent BrandScript pass.

The session covered all seven SB7 lenses across eight question deployments
with high-confidence answers throughout. Several findings landed with
unusual structural weight and are flagged here for the value-proposition
and three-word-brief-voice sessions that follow, and for the messaging
category retrospective that will eventually synthesise the three.

## character — the customer as hero

The dev's primary want is the **ability to articulate a section's full
concern-stack as a unified mental model** — the kind of articulation
developers normally internalise and never have to externalise, but which
becomes load-bearing when the implementation audience shifts to AI and the
design-coherence audience extends to editors and end users. The articulation
is the essence-of-thinking made transferable.

This reframes the storybrand character-lens default. Flow is downstream of
this — flow becomes available *because* the articulation is unified. Agency-
distribution is downstream — agency distributes well *because* every party
shares the same model. The primary want is the **articulability itself**,
with flow and agency-distribution as the consequences that follow when
articulation is structurally supported.

AI is positioned as a **channel that demands externalisation of the dev's
normally-internal model**, rather than as a fourth tier alongside dev /
editor / customer. The pressure AI puts on the developer role — the shift
from implementer to specifier — surfaces the articulation discipline that
*was always good practice* but was previously invisible because
internalisation absorbed the work.

## problem — the three layers

The problem element produced its three layers with unusual clarity, and
the internal-layer naming in particular reframes storybrand's default
vocabulary in a way the retrospective should note.

The **external layer** is *lossy handover at every stage of the design-to-
implementation-to-maintenance chain*. Designer → frontend dev → backend dev,
each handover lossy in mental-model-of-section; then once implemented, the
section's concerns are split across technologies (PHP template, JSON export,
database, frontend assets, editor UI) such that no single location carries
the full section-meaning. Even a co-located JSON export carries no guarantee
of accuracy against database state. The dominant patterns producing the loss
are ACF+JSON-export, fragmented stacks across files and databases, and
Gutenberg-blocks-coupling-data-to-templates.

The **internal layer** is **practiced acceptance** — the dev has *learned*
that perfection is unavailable, that compromise is the default, that
meaning-loss is the cost of working in a fragmented toolkit. This is
acceptance as *acquired posture*, not resignation as collapse. The dev keeps
doing the work; they just stop expecting the toolkit to support what the
work actually requires. Behind the acceptance sits the dev's structural
knowledge — watched repeatedly — that *lost-meaning produces lost-value*:
sections whose meaning got lost get under-used because nobody understands
what they're for, then deleted out of confusion, or ignored and never
updated. The principle "the more meaning a section has, the more value it
holds" is the corollary the dev has internalised but cannot operationally
protect with the standard toolkit. This is a sharper internal-layer reading
than storybrand's default produces — the dev isn't anxious or frustrated in
a generic sense; they have *adapted* to an environment where meaning leaks.

The **philosophical layer** produced what was one of the strongest single
signals across the whole discovery to date. The claim: **the value the
agency brings deserves to land with the client and not be eroded by tooling
that fails to carry meaning**. Agencies are the experts; clients come to
them to gain value; agencies invest in articulating that value through
design and discovery; and a toolkit that fails to carry that value through
implementation into the editor's daily use is *complicit in the erosion of
the relationship between the maker and the client*. The story-evidence: a
designer and dev worked on a website; someone on the client side who hadn't
participated in the articulation work took the sections, used them in
entirely the wrong way, asked for renames because the original names felt
confusing, *imposed their own value on top of the work*, and the agency's
response was to disengage into maintenance mode. The philosophical layer
has three nested claims: (1) agency expertise and the value it produces are
real; (2) toolkits that fail to carry meaning across handovers cause the
agency's value to be lost or actively overridden, which feels like a
betrayal of the agency's investment; (3) better tooling can carry the
meaning forward, can make value legible to editors and end users, can
preserve the maker-client relationship rather than letting toolchain
fragmentation erode it.

The philosophical layer connects load-bearingly to identity's Caregiver
register (*promoted-not-protected*, *Caregiver-as-nods*, *build up not
drag down*) and to positioning's *grounded* filter-word. Without this
philosophical layer, the Caregiver register is generic warmth; with it, the
register carries a specific ethical commitment: *we build tools that protect
the value the maker brings into the client's hands*.

## guide — empathy and authority

The empathy and authority halves of the guide element **collapse into a
single mutually-reinforcing move** rather than sitting as two separable
components. This is a sharper structural finding than storybrand's default
treats them as.

Empathy operates through two specific channels: the brand's **specific
language** — talking explicitly about *value added and value lost during
development*, naming the tooling-can-help-reclaim-the-loss frame — and
through demonstrated **awareness of the agency-client dynamic** that
produces the loss. The brand doesn't perform empathy by saying "we
understand your pain"; it demonstrates empathy by *using vocabulary that
only emerges from having lived the experience* and by *naming the dynamic
the dev has lived through but rarely sees named in tool-marketing*.

Authority is structurally derivative of empathy. The reasoning chain: the
brand can only speak this specifically about value-loss-during-development
if the brand has *lived through it*, which means the brand has the
experience-base from which to make architectural decisions, which is what
makes those decisions credible. Authority is the reader's inference from the
empathy's specificity. **Each feature is then articulated with reasoning** —
why it was created, what idea it's helping build up, what discipline it's
enforcing — and this feature-reasoning is the second-order authority signal.

This produces a load-bearing structural finding for the brand voice:
**empathy is the load-bearer; authority is its consequence**. Most messaging
treats these as parallel ("we understand you" + "we have the credentials").
The WPCE inverts this: empathy *carries authority inside it*, and any
feature articulation that doesn't show its reasoning structure breaks the
brand's authority because it breaks the chain from lived-experience to
design-discipline to feature.

Flagged for three-word-brief-voice: the SOUNDS register has to support
empathy-as-load-bearer. A voice that's too clinically informational breaks
the chain by omitting the empathy; a voice that's too emotive breaks it by
performing empathy without earning it through specificity. The voice has to
be *specific-and-reasoning*.

## plan — process and agreement

The **process plan** is multi-modal at the entry point and converges on a
single shape after first encounter. Five steps with entry-point flexibility:
(1) first encounter through website-reading or video-walkthrough or maker's
own work or peer recommendation — multiple valid first-encounter shapes,
consistent with cx-journey-v1's multi-modal awareness pattern; (2) install
the plugin, configure a single section in a test project the dev is already
working on, render end-to-end with test content; (3) use the section on 2-3
pages for the power-features to become visible and first-success to
crystallise; (4) decide on continuation — adopt on the current project,
recommend sideways to a peer, or commission on the next project; (5)
evaluate paid features against evolving needs and convert when the value-add
justifies the cost.

The **agreement plan** carries four commitments: (a) **no lock-in** — export
tooling, declarative config, source-of-truth in version control, freedom to
leave with work intact; (b) **schema-evolution safety** — change the
section's structure over the site's life without losing data, breaking
content, or manual per-site repair; (c) **fully-usable free tier** —
production-grade sites build-able on the free tier; paid features extend the
product without gating basic usability; (d) **Caregiver register
operationally** — never punish for not knowing, never condescend, never
patronise; treat the dev as the expert they are and provide tools that
augment craft rather than replace judgment.

## call-to-action — direct and transitional

The **direct CTA** is *try out the free plugin*, with the variant *try the
free plugin with a starter kit* offered alongside the bare-install path so
the dev who wants ready-made examples to work against has a lower-friction
entry. The starter-kit variant reduces first-success friction: the dev can
render-end-to-end-with-test-content immediately by inheriting a worked
example rather than building from blank.

The **transitional CTA** is *engage with the content explaining what the
WPCE is, why it was built, and what the brand is trying to do*. The shape
of this content is **discovery-output-as-public-articulation** — the
stories, the ways-of-thinking, the architectural reasoning, the
philosophical claims — presented so that readers can absorb the *why* and
use that understanding to maintain and add value in their own work. The
transitional CTA is essentially *come read the reasoning structure that
produced the tool*, where reading-the-reasoning is its own value (the dev
learns ways of thinking they can apply generally) before any tool-
evaluation conversation begins.

This is a structurally distinctive transitional ask worth flagging for the
later messaging sessions and the retrospective. Most tool brands' trans-
itional content is product-marketing (feature articles, comparison pages,
case studies). The WPCE's transitional content **teaches the dev to think
the way the WPCE was built to think**, and that thinking has value to the
dev independent of whether they adopt the tool. The brand is *building up*
the dev's capacity to think well about sections, not *protecting* its tool
from competitor comparison. The Caregiver-as-architecture pattern from
audience surfaces here at a meta-level: the brand's *content strategy itself
is Caregiver* — it gives away the reasoning rather than gatekeeping it.

## avoiding-failure — the quiet erosion

The avoiding-failure element produced what was the **sharpest reframing in
the session**. The stake operates at both the solo-dev-to-client scale and
the agency-multi-handover scale with the same structural property: *the
value of the discovery and branding work doesn't survive into the client's
daily operation of the site unless something structurally protects it*. The
stake is not about pain-amplification ("you're tired of X"); it's about
**naming an invisible cost that the build-team feels but the industry
rarely articulates**.

Most tool-marketing positions itself against *visible* failures — sites
that break, plugins that conflict, performance that degrades, costs that
mount. The WPCE positions itself against an *invisible* failure: the quiet
watering-down of discovery and branding value as the work moves from
articulation to implementation to client-use, with no one in the chain
explicitly acknowledging that the loss has happened. The dev knows it's
happening; the designer knows it's happening; the team-that-built feels it
as the *quiet erosion of why we did the work*. But the agency doesn't
usually name it as a structural problem because there's no toolkit-language
for what's being lost. The WPCE surfaces the invisible cost and gives it a
name.

The change-state stake is *continuing to feel that quiet erosion as a fixed
property of the work*. The brand's content surfaces this — names the
invisible cost, makes the structural problem visible, gives the team-that-
built language for what they've been feeling — and the WPCE itself becomes
*the structural protection*.

This resolves the agency-level-vs-individual-dev-level question raised
mid-session: the stake operates at every team-size, from solo-dev-to-client
through to multi-handover-agency-to-client. The scale changes the number of
handovers but not the structural property — *value gets watered down
without something structurally protecting it*. The BrandScript's character
doesn't have to choose between *individual dev* and *agency dev*; the felt
experience is the same; the WPCE addresses the same structural property at
both scales. (This is consistent with audience synthesis's protagonist-tier-
asymmetry tension being held at the *editor / dev* split, not at the *solo
/ agency* split.)

The marketing register is **idea-led** — name the structural property as a
principle, name that this is rarely articulated in agency-life, let the dev
pattern-match themselves into the description. Do not lead with pain-
amplification; do not say "you're tired of this"; do not exploit the felt
experience for sales pressure. The brand respects the felt experience by
naming it accurately and offering structural protection. This honours
audience synthesis's *pain-first design discipline vs idea-led marketing
positioning* tension by translating storybrand's avoiding-failure into the
idea-led register at the marketing surface while preserving the avoiding-
failure stake as the underlying BrandScript material.

## achieving-success — freed bandwidth, articulation-becomes-operational

The achieving-success state is **the dev releasing the cognitive load of
the minutia and stepping back to see the whole and the meta-whole**. Once
attention is freed from concern-fragmentation — the holding-of-multiple-
surfaces, the tracking-of-section-state-across-database-and-template-and-
frontend, the manual bridging-work the standard toolkit demands — the dev
can move from *implementing-this-section* to *seeing-the-whole-system-of-
sections* and then to *seeing-the-meta-system that produces the whole*. The
cognitive bandwidth that was being burned on bridging gets reinvested into
stepping back.

This freed bandwidth is what makes the **articulation discipline** become
operational rather than aspirational. The character-lens want — *the ability
to articulate a section's full concern-stack as a unified mental model* —
is *the actual practice* the success-state enables, not just an abstract
ambition. The dev who's no longer absorbed in the minutia can describe the
system to AI collaborators well enough that AI becomes a high-leverage
implementor; can describe the section to other devs and designers in a way
that survives handover; can describe the brand's value to clients in a way
that the discovery and branding work doesn't get eroded by under-
articulation. **The dev's articulation becomes a temptation-reducer against
erosion** — the more clearly the value is described, the less room for it
to be quietly watered down.

This closes the BrandScript's character and achieving-success into a tight
loop. They aren't separate elements; they're the same loop, with the
toolkit acting as the loop-closer. The toolkit's structural support for
unified articulation moves the dev into the freed-attention state; in that
state, high-quality articulation actually happens; the high-quality
articulation reduces erosion; the reduced erosion preserves the value the
discovery-and-branding work created; the preserved value reinforces the
team-that-built's investment; the reinforced investment loops back into
the dev wanting to do more articulation work.

This is *Self-realisation* (primary archetype in Miller's three-archetype
taxonomy), with *Restored-wholeness* as the secondary register emerging as
a downstream effect (the value survives, the relationship is preserved, the
work lands). *Elevated-status* sits as a third-order downstream effect — the
dev's work becomes distinctive because it carries meaning others can engage
with — but is not aspired-to directly; it is the side-effect of self-
realisation operating well.

Flagged for the value-proposition session: the gain-creators side of the
canvas will need to articulate the *freed-cognitive-bandwidth → stepping-
back-to-see-whole → unified-articulation-becomes-operational* loop as one
of the WPCE's deepest gains. The standard tool-marketing gain ("our tool
makes section-building faster") is at the wrong altitude. The WPCE's
distinctive gain operates at the *attention-and-articulation altitude* —
faster section-building is incidental; *the dev's craft moving up to the
meta-whole* is the real gain.

---

```yaml
questions-deployed:
  - id: what-does-your-customer-want-most
    lens: character
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "the AI-collaboration framing as transformation of the developer role itself — AI as channel-demanding-externalisation rather than fourth audience-tier"
  - id: what-barrier-stands-between-your-customer-and-what-they-want
    lens: problem
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "internal layer as practiced acceptance rather than generic frustration; lost-meaning-produces-lost-value as the structural knowledge the dev has internalised"
  - id: what-makes-this-problem-bigger-than-just-a-practical-inconvenience
    lens: problem
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "agency-as-load-bearing-customer-unit; the philosophical claim about value-stewardship as the moral content the Caregiver register is in service of"
  - id: how-do-you-show-your-customer-you-understand-their-situation
    lens: guide
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "empathy-as-load-bearer-with-authority-derivative-from-it — structural inversion of storybrand's default; voice has to be specific-and-reasoning to preserve the empathy-authority chain"
  - id: what-simple-steps-does-the-customer-take-to-engage-with-you
    lens: plan
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "multi-modal entry-point at step 1 — website-reading or video-walkthrough or maker-work or peer-recommendation, all valid first-encounter shapes"
  - id: what-are-you-directly-asking-your-customer-to-do
    lens: call-to-action
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "transitional CTA as discovery-output-as-public-articulation — content strategy is itself Caregiver, teaches dev to think the way the WPCE was built to think"
  - id: what-does-the-customer-risk-by-not-acting
    lens: avoiding-failure
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "stake as quiet erosion felt by team-that-built but not articulated in agency-life; marketing translates the stake into idea-led register honouring audience synthesis's pain-first-design-vs-idea-led-marketing tension"
  - id: what-does-life-look-like-for-the-customer-after-they-succeed
    lens: achieving-success
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "character ↔ success closed loop — freed-cognitive-bandwidth enables articulation discipline to become operational; gain-creator material for value-proposition at attention-and-articulation altitude"

lenses-touched:
  - character
  - problem
  - guide
  - plan
  - call-to-action
  - avoiding-failure
  - achieving-success

skipped-frameworks: []

session-retrospective-notes: ""

re-entry-markers: null
```
