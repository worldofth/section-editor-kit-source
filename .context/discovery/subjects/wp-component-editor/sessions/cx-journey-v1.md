# Session: cx-journey — wp-component-editor — v1

This session ran the cx-journey framework against the *dev tier* of the
WPCE's customer journey — the agency dev (Roots/Sage-stack, agency-
distribution-care orientation) the positioning and ideal-client work
have densely articulated. The protagonist scoping was made explicit at
Phase 2 because cx-journey's protagonist is structurally ambiguous for
this subject: three plausible tiers (dev, editor, business-owner)
operate journeys of structurally different shape, not the same journey
through different lenses. The subject elected to run both dev and
editor passes as separate sibling artefacts under the same framework
(cx-journey-v1 for dev, cx-journey-v2 for editor) rather than as a
combined file, because the journeys are structurally different (the
dev's is a *toolkit-adoption* journey; the editor's is a *commissioned-
tool-encounter* journey) and the retrospective will read them more
cleanly as separated documents. This artefact covers the dev pass
only; the editor pass follows under cx-journey-v2.

The session traversed all six canonical stages (awareness,
consideration, decision, onboarding, use, advocacy) with consideration
taking two questions (the standard consideration probe plus the
breakdown-points sub-question), producing eighteen distinct findings
across seven question deployments. A recurring meta-pattern surfaced
across three of the six stages — the subject's *refusal to designate
single canonical cases* — which is recorded as its own integrative
finding because it crosses the lens structure and reshapes how
downstream messaging and synthesis work should treat journey-stage
content.

The session also surfaced a *distribution-model constraint* I had not
loaded going in — *no public repo* — which materially changes the
information environment at the consideration stage and propagates
forward to use and advocacy. The WPCE distributes under a commercial-
plugin model (closer to Bricks Builder or commercial ACF extensions
than to open-source-with-pro-tier ACF itself), which removes the
maintainer-risk evaluation signals (commit history, issue activity,
community size) that agency devs default to during consideration. This
shifts load onto the materials that *are* available — the website,
documentation, free-tier polish, starter kits, written voice — and
makes support-responsiveness do more work at use stage where bug-
response velocity becomes a *primary* retention signal rather than a
backstop.

## awareness

The awareness stage's primary finding is that the agency-dev segment's
information-acquisition behaviour is *channel-equivalent* rather than
*channel-decisive*. Newsletters, articles, video, social media, direct
peer messages — each carries slightly different audiences and touch
points, and no single channel dominates. The strategic implication is
that the WPCE's marketing strategy at awareness is *breadth across
forms* rather than *depth in one channel*. The bet is multi-channel
presence so that devs who weight different channels differently can all
find the WPCE in the channel they actually scan. This is structurally
different from single-channel-dominant markets (e.g., enterprise B2B
where LinkedIn dominates, or indie SaaS where Twitter/X dominates) and
should be recorded as a structural property of this segment rather than
a tactical preference.

The receptivity-condition finding corrected my framing at the question's
opening: I had asked "what friction has to be true for the dev to be
receptive" and the subject reframed — agency devs are *constantly on
the lookout for the new thing to try*. Receptivity is not friction-
driven but curiosity-driven; the WPCE doesn't need to wait for a dev
to be hurting to land an awareness moment. What it needs is to *present
an interesting idea or a different way of looking at something*. This
locks tightly to identity's curiosity-driven engagement-bringer pattern
and to the positioning category's idea-led-over-problem-led bet — the
awareness-stage content should not lead with pain-amplification ("are
you tired of ACF?") but with ideational hook ("compose, not configure").
The dev's awareness state is *latent receptive curiosity*, not *active
problem-search*, and content shaped for active-problem-search readers
will misfire on this segment.

The subject's own conservatism caveat is worth preserving as a counter-
weight to the curiosity finding: while devs are receptive to interesting
ideas, *adoption defers* on integration-cost-and-fallback uncertainty.
The generator-function example is precise — interesting but adopted
late because no fallback meant breaking the contract with users on
older browsers. The corresponding WPCE pattern is: agency devs may find
the WPCE interesting at awareness but defer adoption because of
*integration-cost-and-fallback* concerns that surface later (does it
work with existing client sites? what happens if the project moves to
another dev? is there a path back if it doesn't work out?). Awareness
can land cleanly while adoption gets gated at decision and onboarding;
the two stages need different content shapes and should not be
conflated.

The follow-up question pushed the channel-vs-content question further
and surfaced the *awareness-first scanning posture* as an information-
architecture finding rather than a marketing-channel preference. The
subject described their own posture as: "it's always been important to
be aware of what there is, more so then knowing the details of
everything" — building an internal index of *things that exist and
roughly what they're for*, then searching that index when real
situations arise. This is a *catalogue-building strategy* and it has a
specific implication for awareness-stage content design: the content's
job isn't to teach the dev how to use the WPCE or to convince them to
adopt it, it's to *make a clean, memorable index entry*. One line, easy
to remember, easy to pattern-match against a future situation. The
depth lives at consideration when the dev returns to the index entry
with a real need. Long-form depth at the awareness stage misframes the
job.

The subject also named the implicit-problem move as the correct balance:
"acknowledge the problem implicitly when presenting the new idea."
Heavy problem-aware framing signals pain-amplification marketing and
triggers scroll-past in this segment; implicit acknowledgement (a hook
that *implies* the failure mode without naming it) signals that the
writer understands the landscape without performing pain. The dev does
the pattern-matching themselves, and self-completed insights stick
harder than spoon-fed ones. This is consistent with the idea-led
positioning bet and worth carrying into messaging-category work as a
specific copywriting discipline rather than a vague tone preference.

The awareness-first scanning posture also resolved an implicit segment-
vs-general question: the posture is a *meta-property of the agency-dev-
with-care segment*, not of devs in general. Mainstream-WP devs solving
today's problem with today's tools tend to search when they have a
problem; the agency-dev segment takes in more than they currently need
because they're building latent option-space for future client work.
The segment is therefore distinctive enough to design content-shape-
targeting around, even if channel-targeting remains broad.

## consideration

The consideration stage took two questions (the standard probe plus the
breakdown-points sub-question), and the findings cluster around two
themes: *how the comparison surface is structured* and *where deferral
actually happens during evaluation*.

The comparison surface finding is precise and structurally important.
ACF Pro and ACF Pro Plus are the WPCE's *primary comparison anchors by
design*: the subject explicitly built the field set to match or parallel
ACF Pro and Pro Plus offerings. This is a deliberate market-entry move
and it has a downstream consequence — the dev comparing the WPCE to ACF
will not encounter a *missing-fields* objection because field coverage
has been scoped to remove that objection. What remains after field-
parity is established is *everything else*: composition model, editor
UX, code architecture, integration friction, philosophy. The field
comparison is table-stakes; the *real* comparison happens above it. By
matching the incumbent's surface area on the legible axis (fields), the
WPCE forces the comparison onto the axes where it actually differentiates,
which is exactly where the WPCE's distinctive bet lives.

The evaluation-criteria finding is two-part: *free-tier-first* and
*implementation-cost-aware*. The dev checks "what do I get without
paying" as the first evaluation layer — not just price-sensitivity but
*evaluation discipline*, because the free surface is what they'll demo
to clients who balk at line items, what they can use on small projects,
and what signals whether the maintainer is generous-by-default or
extracting-by-default. ACF's free-tier strategy is a known good in this
market; the WPCE's free-tier offering will be evaluated against that
benchmark. Alongside this, the dev is doing *forward-modelling on
implementation cost*: not "is this cool" but "if I picked this for the
next project, what would I be signing up for?" Migration cost from
existing ACF sites, compatibility with existing theme code, onboarding
cost for the editor, reversal cost if it doesn't work out. The
implementation-cost question is *the* gating concern once field-parity
is established, and the conservatism note from awareness reinforces it.

The starter-kit role surfaced here and was iteratively refined across
the consideration and onboarding stages. My initial framing positioned
the starter kit as "implementation-cost reduction at consideration"; the
subject corrected this with two layered adjustments. First (at
consideration), the starter kit's primary job is *editor-side proof* —
giving the dev a working artefact to show the editor what the experience
will be like, which moves the editor's pre-onboarding consideration
into the dev's consideration stage. Second (at onboarding, when I
narrowed too far), the starter kit is *multi-purpose* — serving
implementation-cost reduction (a given, not a primary differentiator),
editor-side proof, *and* dev pedagogy (the kit teaches devs how to use
the WPCE through worked-example code), with no single primary job. The
design discipline is to ensure all three uses are served without one
crowding the others out: a kit that's pedagogically clear but shows a
mediocre editor experience fails one job; a kit that demos a polished
editor experience but has opaque code fails another.

The breakdown-points sub-question surfaced the *no-public-repo
distribution model* as a constraint I had assumed away. I had
hypothesised five drop-out points at consideration: documentation depth
failures, maintainer-risk signals, integration friction during starter-
kit run, editor-side proof gaps, and comparison-anchor anxiety. The
subject confirmed *documentation depth* and *comparison-anchor anxiety*
as the realistic drop-out points and rejected *maintainer-risk* (no
public repo exists, so the signal isn't available to either confirm or
deny), *integration friction* (not seen as significant), and *editor-
side proof* (the starter kit addresses this). The no-public-repo
finding is itself important for downstream stages: the dev cannot do
their usual maintainer-risk pattern-match (no commits to scan, no
issues to read, no stars to count), so evaluation has to happen through
other signals — the website itself, documentation quality, demo/starter-
kit polish, written voice, evidence of active development through
changelog or release notes. These become *higher-leverage* signals
because they are the only signals available. The free-tier-evaluation
discipline also has to do more work; without repo-spelunking, the free
tier is the dev's primary way to assess "is this serious or hobbyist?"
The free tier *is* the maintainer-quality proof in the absence of repo
evidence.

The comparison-anxiety finding crystallised the WPCE's positioning
discipline at consideration. Direct ACF comparison would be *numerous
and difficult to parse* — feature-by-feature matrices, edge-case
differences, philosophical drift across categories — and a dev landing
on a comparison table doesn't come away with a clean idea, they come
away with cognitive load and the suspicion that the differences are
marginal. The move is to *foreground the WPCE's distinctive idea*
(composition over configuration, editor-as-composer, sections-as-
vocabulary, agency-distribution-across-tiers) and let direct comparison
sit as *secondary reference material* for the dev who specifically
wants to verify field parity or migration paths. This is identity's
idea-led positioning surfacing at the consideration stage. The dev who
returns to their WPCE index entry should encounter a deepening of the
idea they filed, not a translation of that idea into ACF's vocabulary.
This also explains why the WPCE shouldn't lead with "ACF alternative"
framings — leading with comparison cedes the ideational frame to the
incumbent.

## decision

The decision-stage findings reshape my initial mental model in a
significant way: this is not a single-moment funnel-conversion stage,
it is *multi-tier and multi-pattern*.

The free-tier finding is structurally important. I had been treating
the free tier as a *decision-aid* — something the dev evaluates in
order to decide whether to buy. The subject's framing is different and
more interesting: *the free tier is intentionally rich enough to be
genuinely useful on its own*. The funnel logic isn't "free tier is the
demo, paid tier is the product" but "free tier is a fully usable
product, paid tier is the *extended* product for users who've already
proven (to themselves) that they want more." The conversion mechanism
isn't "did the demo convince you?" but "did you build something, enjoy
the experience, and then encounter a specific pro feature that you
actually need?"

This bifurcates the decision stage into *at least two decisions*:

The *free-tier adoption decision* is a low-friction commit to use the
WPCE on a project using the free tier. The decision here is essentially
"this is interesting enough and useful enough to bet a project on, with
the free surface alone covering my needs."

The *pro conversion decision* is an independent later moment, triggered
either by hitting a free-tier ceiling on a current project (a specific
pro feature is needed) or by upfront recognition that pro is needed for
the kind of work being commissioned. The conversion can happen at
first-encounter (dev sees pro features, decides upfront pro is right)
or after free-tier use (dev knows the tool, hits a specific need). The
"decision" stage therefore needs to be read at two levels for this
subject; treating it as a single funnel moment would erase the
structural difference.

On the *decision-tip pattern* question, the subject refused to designate
a single primary mode, and that refusal is itself the finding. All
three modes I had proposed (project-triggered, peer-validated,
incremental-trial) are real, none dominates, and they typically
*compound* rather than substitute. A peer mentions the WPCE (peer-
validation), the dev catalogues it, a project arrives that fits
(project-triggered), the dev tries the free tier on a small piece first
(incremental-trial), then commits to the full project. Decision in the
WPCE's cx-journey is therefore an *accretion of small commits* across
peer-validation, project-fit, and free-tier-trial. Each commit is
reversible; the cumulative effect is adoption. The marketing/positioning
implication is that *no single piece of decision-stage content has to
carry the whole conversion weight*. Pricing pages, comparison tables,
case studies, starter kits, free-tier downloads, pro-feature lists —
each contributes to the accretion. Designing as if "this is the page
that converts the dev" misframes the problem; the better frame is
"what's the next small commit we're enabling and how do we make it
cheap?"

## onboarding

The onboarding-stage findings are sharply specified and carry direct
design implications for the starter kit, the documentation, and the
admin surface.

The *first-success moment* is *end-to-end-render-with-test-content*,
not a single-step configuration moment. The success threshold is the
*complete loop closing*: a component is built, test content has been
added through the editor, and the rendered output on the live site
matches what the editor composed. This is a substantially higher bar
than other field/component tools require (where "I registered a field
and saw it in admin" might count as success). Two implications follow:

First, *onboarding has to drive the dev to this moment quickly*. If the
success moment is the full loop, the starter kit's role gets even more
weight than the prior findings recognised — it is the *first-success-
moment accelerator*. Out of the box, the kit needs to present at least
one component already wired end-to-end with test content rendering, so
the dev experiences the success before they've done the work to earn
it themselves. This becomes the proof-of-concept they modify to learn
the system rather than building from scratch and risking the first-
success moment being delayed by hours of foundational scaffolding work.

Second, *the success threshold defines the failure surface*. Because
success is the full loop closing, failure modes include anywhere in the
loop: theme integration breaking the render, editor-admin not showing
the field correctly, field-data-to-render-output mismatches, build-
pipeline issues that prevent the live site from updating. The dev's
"did this work?" check requires *all of these* to work before the win
lands. Any single broken link prevents the success moment.

The *first-friction moment* is two distinct frictions, both worth
recording separately because they have different shapes and different
solutions.

*Option-overload friction* is a menu-paralysis problem at first
encounter, structurally common in feature-rich tools. The WPCE's bet on
free-tier-richness (the decision-stage funnel finding) intensifies it:
a rich free tier means more options visible from the start, which is
good for power-users-who-stay but punishing for first-day onboarders
who need to know what to *ignore* before they can know what to use. The
mitigation pattern is *progressive disclosure*: the first-onboarding
surface presents a curated minimal subset, with the full option-space
accessible but not foregrounded. The starter kit can carry this work by
*using* a minimal subset of options in its components — implicitly
modelling "here's what you reach for first; the rest is there when you
need it."

*Handle-by-convention friction* is a different class of friction
entirely. It's not menu-paralysis; it's a *convention-over-configuration
trap* where the convention is invisible until violated. The dev creates
a content-type file, names it intuitively, and then can't figure out
why the handle doesn't match what they expected — because the
relationship between filename and handle is implicit. Sage devs are
accustomed to this class of convention (Blade template naming, partial
conventions, Acorn container patterns all work this way) but the
specific convention still bites the first time it's encountered in a
new tool. The mitigation isn't to abandon the convention (it's load-
bearing for the system's coherence) but to *make it documented and
discoverable*: a clear early-docs section on naming conventions, error
messages that explicitly name the convention when handles don't
resolve, the starter kit's files explicitly named so the dev sees the
pattern in working code before they have to derive it.

The two frictions together suggest a specific onboarding-design
discipline: *the starter kit and early docs should foreground the
conventions and the minimal-subset, hiding the breadth until the dev
has crossed the first-success threshold*. Conventions documented up
front means handle-friction never happens; minimal-subset modelling in
the starter kit means option-overload friction is deferred until the
dev has confidence to explore. Both frictions are *avoidable* with
proper onboarding sequencing; both are *predictable* without it.

A *dual-path onboarding* structural note also surfaced: the WPCE
supports both a GUI/admin path and a hand-coded path for field/component
creation, and these paths have different friction profiles. The GUI
path's friction lives at option-overload (lots of menus and field types
visible); the hand-coded path's friction lives at convention-discovery
(filename-as-handle and similar conventions). A Sage/Roots-fluent dev
will likely jump to the hand-coded path; a more GUI-comfortable dev
will start in admin. The starter kit may need to demonstrate both paths
to serve both onboarding styles, and onboarding-stage content should
probably name the path choice explicitly rather than assume one default.

## use

The use-stage findings include the most significant single finding of
the session — *migrations as the load-bearing long-term-use feature* —
which reshapes my understanding of the WPCE's long-term value
proposition and propagates implications back into the decision stage.

I had been treating migrations as a *capability* the WPCE offers
without recognising migrations as the *structural keystone of the
sustained-use relationship*. The subject's framing is sharper:
migrations are what makes ongoing change *safe*, and ongoing change is
what all CMS work eventually requires. A field type evolves, a
section's vocabulary tightens, a component gets renamed, a content
model that worked at v1 needs restructuring at v3. In tools without
disciplined migration support, these changes either don't happen (the
schema calcifies and the tool's bet decays) or they happen
*destructively* (content gets lost, dev confidence erodes, the tool
starts to feel like a risk rather than an asset).

The specific migration shape the WPCE provides is three connected
capabilities working as a single discipline. *Impact visibility* —
before committing a change, the dev can see what content will be
affected; the change isn't a leap of faith. *Declarative migration
authorship* — the dev describes the transformation (rename this field,
restructure that component, move this content from here to there)
rather than writing imperative code to walk the database; the migration
is reviewable as a statement of intent. *Mass execution with rollback-
style confidence* — the migration runs across all affected content, the
dev sees the result, the dev knows whether to commit or roll back.

The downstream consequence the subject named is the load-bearing part:
this turns *exploration* into a safe activity. A dev who knows they can
change anything and migrate cleanly *explores more*. A dev who knows
changes are dangerous *freezes*. The WPCE's long-term-use value is
therefore *not just "you can build sites with it"* — it's *"you can
build sites with it and they will keep evolving cleanly as the work
demands."* This is a different bet than ACF's bet (which essentially
ignores schema-evolution and leaves migration as an unsolved exercise
for the dev), and it locks tightly to two earlier findings: free-to-pro
conversion (the decision-stage finding) — migrations build the
confidence that lets devs explore pro features, without migration
safety, exploring a pro feature carries irreversibility risk; with
migration safety, exploration is reversible, so the migration
discipline is a *conversion enabler* not just a retention feature. And
identity's agency-distribution pattern — migrations distribute
*temporal* agency. The dev who builds today doesn't have to perfectly
predict the schema needed in two years; they can let the schema evolve
as understanding deepens, with migrations carrying the cost of evolution.
This is a Caregiver-register move at the architectural level: the
system *takes care* of the dev's future self.

This finding deserves cross-category callout in synthesis — migration
discipline is one of the WPCE's structurally distinctive bets, not a
peripheral feature.

The *erosion-pattern* finding produced a structural correction. I had
hypothesised an editor-rejection erosion mechanism ("an editor who
hates the composition model pushes the dev back to a fixed-template
tool"), and the subject corrected the underlying assumption: *sections
are optional* in the WPCE. The tool accommodates the fixed-template
editor as well as the composition-minded editor by simply not requiring
sections to be used. The dev doesn't have to evaluate the WPCE on the
basis of *all their editors being composition-friendly*; they can adopt
the WPCE on a project where some templates are composed (marketing
pages, landing pages, anywhere the editor benefits from compositional
agency) and other templates are fixed (content-page types where the
editor's job is paragraph authorship, the rich-text-singular-prose
pattern from ideal-client work). The erosion mechanism I imagined
doesn't fire because the WPCE accommodates editor pushback *within
itself*. The marketing/positioning implication: the WPCE doesn't have
to position itself as *only* for engagement-bringer editors. The *bet*
is for engagement-bringer editors, but the *accommodation* covers a
wider population, which lowers adoption risk for agency devs whose
editor population is mixed.

The remaining erosion risks the subject identified are both
*operational disciplines* rather than feature gaps. *Editor-side UX
issues* — the dev can adopt confidently, but the editor's day-to-day
experience is largely outside the dev's control once configured, and
persistent unresolved editor-side friction surfaces to the dev as
complaint, becoming a slow drag on confidence. The mitigation is
editor-side UX iteration discipline: the WPCE's roadmap needs to take
editor-experience feedback as first-class signal. *Bug-response
velocity* — without a public repo, the dev has limited visibility into
"is this bug being worked on, is it acknowledged, when can I expect a
fix?" If a critical bug hits a live client project, the response-time
experience either confirms or destroys agency-dev confidence in betting
future client work on the WPCE. This compounds with the no-public-repo
distribution model: support responsiveness has to do *more* work
because the usual open-source-community signals (issue acknowledgement,
milestone tagging, community PR) aren't available. These two erosion
risks are operational rather than designable-away; they have to be
lived through.

## advocacy

Advocacy is the chronically-underweight stage per the framework's
facilitator notes, and the findings here are structurally interesting
because they include both a *multi-canonical recommendation-story
finding* and a confirmation of a *cross-tier advocacy channel* most
agency dev-tools don't have access to.

The recommendation-story finding mirrors the recurring multi-modal
pattern: the subject refused to designate a single canonical story.
Multiple stories are equally true and can all become canonical
depending on which one resonates with the recommending dev's
experience. The *velocity story* ("create config, basic template to
check the data contract, build frontend") is the dev-experience-of-
flow story, resonating with devs who value build-pace. The *migration
/ long-term-maintenance story* ("we changed the schema mid-project and
migrations made it safe") resonates with devs who've been burned by
schema-evolution pain and recognise migration discipline as the
keystone. The *lost-value story* — the subject's phrasing was "lost
value system that underlines the migrations" — extends the migration
story into a philosophical claim: migrations don't just protect
current content, they protect *the value the content already carries*
(work invested, decisions encoded, content authored). The system that
doesn't lose value is itself the bet. The *shared-mental-model story*
("the shared mental model is working better with the editors and the
devs are getting good feedback") is the cross-tier-collaboration story;
the dev recommends because their working-life with editors got better,
not just because the tool was technically nice. Each story aims at a
slightly different recommending-dev profile, and the WPCE doesn't need
to choose which story to feature — it needs *recommendation-ready
material for each*, available when a dev wants to point a peer at "the
thing that captures why this matters."

The deliberate-advocacy-mechanic finding is a clean *deferral* rather
than a *rejection*. The subject hadn't considered designed mechanics
(referral, affiliate, community-leader, content-contributor programmes)
and explicitly placed the question into "later" — worth recording as a
deferred-design surface rather than a v1 decision. The v1 advocacy bet
is therefore on *organic advocacy through experience-quality and
ideational hook*, with the deliberate-mechanic question revisited once
organic advocacy patterns have produced enough data to design
intelligent mechanics around.

The *editor-as-advocate* cross-tier channel finding makes explicit
something most agency-WP tools don't have access to: *the editor can be
a recommender too*, and the WPCE's bet on editor-empowerment creates a
constituency that may actively prefer it. The channel operates in at
least three directions. *Editor-to-dev (upward)* — "can we use that
thing on the next project?" — the editor who has experienced WPCE
composition may pull the dev back toward it on new builds, even on
projects where the dev would have defaulted to ACF. *Editor-to-editor
(peer)* — editors talking to editors at other agencies, in marketing
roles, in shared community spaces; the editor with WPCE experience can
recommend it to peers frustrated with their own tooling. *Editor-to-
procurement (upward at client level)* — for agencies where the
commissioning client is involved in tooling choice, an internal editor
who has used the WPCE can advocate during the next commissioning
conversation.

The channel has a design implication: *the editor needs some
lightweight artefact that lets them point at the WPCE*. Not a sales
page (the editor isn't pitching) but a recognisable name, a short
explanation of what makes the composition experience different, and
ideally a way for the recommending editor to point a peer or a dev at
"this thing I've been using that's good." Editor-facing content is
different in tone and depth from dev-facing content; the WPCE probably
needs at least *some* editor-facing surface so the editor-as-advocate
channel can carry signal.

This also locks back to the *commissioned-tool-encounter journey*
framing for the editor's pass (cx-journey-v2): the editor's journey
isn't symmetrical with the dev's, but the editor still becomes an
*active participant in the dev's awareness-stage* through the editor-
as-advocate channel. A successful editor-side experience on one project
becomes an *awareness asset* for the next dev's encounter with the
WPCE — which is structurally interesting because it inverts the usual
"dev brings tool to editor" flow into "editor brings tool to dev" on
the next project.

## integrative pattern — multi-modal-refusal

A finding that crosses the lens structure and deserves explicit
treatment in the audience-category retrospective: the subject refused
to designate single canonical cases at *three* of the six stages.
Awareness produced a multi-channel-equivalent finding (no single
channel dominates); decision produced a multi-pattern-accreting
finding (project-triggered, peer-validated, and incremental-trial all
operate and compound); advocacy produced a multi-canonical-story
finding (velocity, migration, lost-value, and shared-mental-model
stories all valid). This is not random variability; it is a *recurring
posture* about how the subject sees the customer journey. The implied
worldview is that *multi-modal realities should not be collapsed into
single-canonical stories*, and design (whether of marketing channels,
decision-content, or advocacy material) should support the multi-modal
shape rather than choose one mode to feature.

For audience-category retrospective work, this becomes a *cross-
framework signal* worth surfacing: the WPCE's audience strategy is
*plural-by-design* rather than *segment-narrowed*. The ideal-client
work tightly defined the engagement-bringer editor as the ideal type,
but the use-stage finding (sections-as-optional accommodating rich-
text-singular-prose editors) and these multi-modal-refusals together
suggest that the WPCE's strategy is *targeted on the ideal but
accommodating across the realistic population* — a positioning posture
that holds the ideal tightly without forcing the segment to be the
only served audience.

## session-close notes

The session ran one journey pass (dev) at v1; the editor pass will run
immediately after this artefact closes as cx-journey-v2 with a
re-entry-marker pointing back to v1. The structural decision to split
the protagonist passes into sibling artefacts was made at Phase 2 and
holds — the dev and editor journeys are structurally different
(toolkit-adoption vs commissioned-tool-encounter) and would have been
forced together if held in a single artefact.

Three closing notes the subject left as retrospective signal: the
*multi-modal-refusal pattern* surfaced three times in this session and
deserves explicit treatment in the audience-category retrospective as
a finding about the subject, not just findings about each lens. The
*no-public-repo distribution model* surfaced as a constraint not
loaded going in and should be carried into future audience and
messaging work because it changes information-environment assumptions
for several downstream design choices. The *migration discipline as
funnel feature* finding crosses category boundaries — it's a use-stage
finding but it also affects conversion-decision and locks to identity's
agency-distribution pattern, and is the kind of cross-category finding
the foundation-synthesis stage should foreground.

---

```yaml
questions-deployed:
  - id: how-does-the-customer-first-encounter-the-brand-or-the-problem
    lens: awareness
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "content-shape-targeting as awareness strategy; segment-vs-general resolved as content-shape-distinctive but channel-broad"
  - id: what-does-the-customer-compare-and-how-do-they-evaluate
    lens: consideration
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "starter-kit as multi-purpose artefact (implementation-cost given, editor-side proof, dev pedagogy); ACF as deliberate comparison anchor forces evaluation onto differentiating axes"
  - id: where-does-the-journey-break-down-or-go-quiet
    lens: consideration
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "no-public-repo distribution model constrains consideration information environment; comparison-anchor anxiety addressed by idea-led-foregrounding not direct comparison"
  - id: what-tips-the-customer-from-considering-to-committing
    lens: decision
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "decision is multi-tier (adoption-decision and conversion-decision) and multi-pattern (project + peer + trial accreting); free-tier is fully usable product not a demo"
  - id: what-does-the-first-experience-feel-like-to-the-customer
    lens: onboarding
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "first-success is end-to-end-render-with-test-content (not single-step); option-overload + handle-by-convention as twin first-frictions; dual-path onboarding (GUI vs hand-coded) with different friction profiles"
  - id: what-does-ongoing-use-feel-like-over-time
    lens: use
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "migrations as load-bearing long-term-use feature and free-to-pro conversion enabler; sections-as-optional widens editor-population accommodation; remaining erosion risks are operational (editor-UX iteration, bug-response velocity)"
  - id: what-makes-the-customer-tell-others
    lens: advocacy
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "multi-canonical recommendation stories require multi-shape content catalogue; deliberate advocacy mechanics deferred to post-v1; editor-as-advocate is real cross-tier channel needing editor-facing recommendable surface"

lenses-touched:
  - awareness
  - consideration
  - decision
  - onboarding
  - use
  - advocacy

skipped-frameworks: []

session-retrospective-notes: |
  Three signals to carry forward: (1) the multi-modal-refusal pattern
  surfaced three times in this session (awareness multi-channel, decision
  multi-pattern, advocacy multi-canonical) and deserves explicit treatment
  in the audience-category retrospective as a finding about the subject
  not just findings about each lens; (2) the no-public-repo distribution
  model surfaced as a constraint not loaded going in and should be
  carried into future audience and messaging work because it changes
  information-environment assumptions for several downstream design
  choices; (3) the migration discipline as funnel feature finding crosses
  category boundaries — it's a use-stage finding but it also affects
  conversion-decision and locks to identity's agency-distribution
  pattern, and is the kind of cross-category finding the foundation-
  synthesis stage should foreground.

re-entry-markers: null
```
