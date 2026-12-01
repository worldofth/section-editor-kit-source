# Session: cx-journey — wp-component-editor — v2

This session ran the cx-journey framework against the *editor tier* of
the WPCE's customer journey — the engagement-bringer editor from
ideal-client-v1, supplemented by the named agency PM from
empathy-map-v1 as concrete grounding. The protagonist scoping was made
explicit at Phase 2 of the v1 session because cx-journey's protagonist
is structurally ambiguous for this subject: three plausible tiers (dev,
editor, business-owner) operate journeys of structurally different
shape, not the same journey through different lenses. The subject
elected to run both dev and editor passes as separate sibling artefacts
under the same framework (cx-journey-v1 for dev, cx-journey-v2 for
editor) rather than as a combined file, because the journeys are
structurally different — the dev's is a *toolkit-adoption* journey
following the standard awareness-to-advocacy funnel for a technical
decision-maker; the editor's is a *commissioned-tool-encounter*
journey where the editor doesn't choose the WPCE but *receives* it from
the dev (or agency PM) and the journey reshapes around that initial
power asymmetry.

The maker-is-customer evidentiary structure cuts harder for the editor
pass than for the dev pass. The subject is not commissioned-from-
outside as an editor — they can observe editors and speak to what
they've seen across years of agency client work, but the lived-
experience fidelity from the dev pass isn't directly available at the
editor tier. This pass operated as *facilitator-observed and subject-
confirmed* rather than *first-person-reported*, with the cross-subject-
generalisability caveat persisting. Where the subject's own dev-tier
experience of working with editors over many projects supplied
concrete grounding — particularly around the 2-3-page crystallisation
pattern, the dev's curatorial responsibility for section-vocabulary
maintenance, and the section-vocabulary-drift erosion mode at use — the
findings carry higher fidelity because the subject has *lived the
consequences from the dev side* of editor experiences over time.

The session traversed all six canonical stages (awareness,
consideration, decision, onboarding, use, advocacy) producing fifteen
distinct findings across seven question deployments (Findings 19-33,
continuing the numbering from v1). The most structurally significant
cross-pass finding is the *cross-tier mirror* between dev and editor
journeys: identity's *invisible-at-mastery* design value surfaces at
both tiers in the same shape, the *don't-lose-value* migration
discipline surfaces at both tiers (dev: schema migrations preserve
content during evolution; editor: lost-values safety net preserves
in-progress work), and the *agency-distribution-by-design* pattern
operates across the dev-editor boundary at every stage rather than
only at use. The two journeys are structurally different in shape but
share the same underlying design values — which suggests the WPCE's
distinctiveness isn't journey-stage-specific but operates as a
*consistent set of bets* applied differently at each tier.

## awareness

The editor's awareness moment isn't marketing. It's the *handover* —
the dev or agency PM hands the editor the site (new or migrated) and
walks them through the editor admin. Three findings cluster here, each
with substantive design implications.

The handover format is variable but the discipline is constant.
Different devs deliver handovers differently — sit-down walkthroughs,
loom videos, hands-off "here's the login" patterns — and the
variability isn't a problem to solve. The discipline that matters is
that *the UX picks up wherever the handover leaves off*. The dev's
handover is sufficient if it gets the editor to the point where the
UX itself can teach them the rest; the dev doesn't need to teach
everything, the UX does. This is "show enough but let them experience"
formalised as a UX-design principle, and it locks back to the section-
mental-model bet: the WPCE's editor UX relies on a single coherent
mental model (sections as the composition unit) which, once grasped,
makes the rest of the system *self-revealing*. The editor doesn't
need to learn each feature; they need to grasp the mental model, and
the features then make sense in relation to that model. This is
structurally distinct from feature-heavy editor UXes where editors
accumulate independent concepts piecemeal — the WPCE's bet is a single
load-bearing concept with everything else as elaborations within that
frame.

The cross-category lock is exact: this is identity's *shared-mental-
model* pattern surfacing at the editor's awareness stage. The editor
and dev share the section concept; the dev's handover is grounded in
the same model the editor will use to navigate the UX; the editor's
exploration unfolds within a vocabulary the dev also operates in. The
mental model is doing collaborative-grounding work, not just teaching
work.

Editor awareness reveals slowly through exploration, not through
deliberate onboarding sequencing. The subject described the pattern as
"the concept of a copy-and-paste button makes more sense [once you've
built more], the section popup starts being more useful, it's the slow
revealing of the available options as you go." This is *progressive
disclosure operating through use*, not through structured curriculum.
The editor doesn't need to learn features in a specific order; they
*encounter* features when their work surfaces a need for them, and the
feature's value is *legible at the moment of encounter* because the
underlying mental model is already in place. This is a substantively
different onboarding philosophy than the dev's — the dev's first-
success requires deliberate sequencing (starter kit demonstrates the
full loop end-to-end with curated minimal-subset), but the editor's
success can be carried by the UX alone if the section mental model is
graspable quickly enough.

A structural consequence worth recording: the WPCE doesn't need (and
arguably shouldn't have) heavy editor-facing tutorial content. A
reference doc the editor can consult when stuck makes sense; a
structured curriculum or video-tutorial sequence misframes how editors
actually learn the WPCE. The progressive-disclosure-through-use
pattern means *the UX is the tutorial*, and content competing with that
pattern (by trying to teach the editor things they would otherwise
discover through encounter) would actively interfere with the natural
learning rhythm.

Editor receptivity is triangulated across three factors: *person*
(some editors greet new tools with curiosity, others with dread, and
the engagement-bringer profile is curiosity-leaning by definition);
*handover quality* (a confident, well-paced handover that respects the
editor's prior tooling experience sets a receptive ground; a rushed or
condescending handover sets a defensive ground); and *perceived UX
difficulty* (the editor's first encounter with the WPCE admin produces
an immediate perceptual judgement — "this looks manageable" or "this
looks overwhelming" — before any actual interaction). The first two
factors aren't the WPCE's design surface; the third is squarely within
it. Empty-state design, the cleanness of the initial admin view, the
section concept's visual obviousness, the absence of overwhelming
option-lists — these set the perceived-difficulty signal *before* the
editor has tried to do anything. This is the editor's mirror of the
dev's option-overload friction (Finding 12), and the mitigation is the
same shape: progressive disclosure, but where the dev's progressive
disclosure is achieved through starter-kit curation, the editor's is
achieved through *admin-UI design that hides depth until it's earned*.

## consideration

The editor's consideration is *experiential*, not *analytical*. They
aren't pulling up alternatives in a tab; they're holding the WPCE in
their hands and comparing it *implicitly* to their prior editing
experience.

The most structurally important finding here corrects a framing
assumption I had carried in. I positioned Gutenberg blocks as offering
*more flexibility* than WPCE sections (infinite block-set vs deliberate
section vocabulary), and the subject inverted the analysis: the issue
with Gutenberg blocks isn't *more flexibility* but *hidden flexibility*.
The block-within-block-within-block pattern means the editor encounters
a tree of options that *unfolds as they explore*, with no surface-level
view of what the system can actually do. This produces two failure
modes — editors *underuse* the system because they don't know what's
available (they never discover the deeper blocks), or editors *can't
master* the system because the option-space is infinite and
unsurveyable. Either way, the editor's mental model of the system is
*partial-and-uncertain*.

The WPCE's bet is the opposite: *all options are on display*. The
editor can see the full extent of the system at the surface level.
This has two consequences. *The editor can predict the learning cost
upfront* — they see what the system contains and can decide "this is
manageable" or "this is more than I need" with no ambiguity about
whether something they need will be lurking three layers deep.
*Mastery is achievable rather than asymptotic* — the editor can
actually *finish learning* the WPCE because the option-space is
bounded and visible. With Gutenberg blocks the editor never quite knows
if they've found all the relevant capabilities; with the WPCE they do.

A power-user edge case worth recording: an editor who has *mastered*
the deep nested-blocks pattern may experience the WPCE as *limiting*,
not because it actually is, but because they're calibrated to expect
expansive flexibility as the marker of a serious tool. This is a real
risk that can't be designed around in the tool itself; the mitigation
is *positioning* — communicating that the bounded option-space is
*intentional* and that *visibility and mastery* are the bet, not
maximum-flexibility. An editor who hears this framing might
recalibrate; an editor who doesn't may experience the WPCE as a step
backward from what they had.

The comparison surface varies by editor origin, and each lands
differently. Coming from ACF flexible-content is the *low-friction*
origin path — clean comparison with "some nice extras," editors
recognise the field-based pattern, the section model maps to ACF's
flexible-content idea, and the WPCE lands as a more polished version
of what they already know. Coming from Gutenberg blocks depends on
whether they were a power-user of nested blocks (potential limiting-
perception) or a casual user who never went deep (the WPCE lands
cleaner because the option-visibility removes uncertainty). Coming
from other CMSes (Drupal, Craft, Strapi) should feel "somewhat
familiar" because the field-based editor experience is the *more
common* pattern across CMSes — WordPress's block-editor is the
outlier in the broader CMS landscape, and the WPCE's field-based
approach is actually the *normative* CMS shape. The structurally
interesting consequence: the WPCE may have a positioning advantage
with editors coming from outside WordPress because they're returning
to a familiar CMS pattern rather than learning a WP-idiosyncratic
block editor.

The editor's evaluation criteria are *experiential, not feature-
driven*: control, reversibility, and predictability — the three things
they need to feel safe operating without the dev as a safety net. The
WPCE addresses these through *visible* safety mechanisms: *undo and
redo buttons* (visible affordance for reversibility; reversal that
exists but is invisible doesn't build trust because the editor doesn't
know it's there), *lost-values safety net* (the editor-side mirror of
the dev-tier migration-safety finding — the same don't-lose-value
principle operating at smaller scale), *optional rather than enforced
validation* (the editor can save partial work without being blocked;
validation educates rather than constrains), and *live preview* (the
gap between intent and result collapses to real-time). Together these
create what the subject called the *safety-to-experiment* condition:
the editor *cannot really fail* in the WPCE. Failure modes that exist
in other editors (lost work, broken save states, surprise renders)
are designed out, and the *visibility* of the safety mechanisms means
the editor *knows* they can experiment. Knowing is the active
ingredient. The slow realisation pattern the subject named ("the slow
realisation that you can't really fail") is the editor moving from
cautious-with-safety to confident-with-safety, and that transition
unlocks the curiosity-driven exploration the engagement-bringer editor
is selected for.

## decision

The editor's decision moment isn't a clean event — it's the
crystallisation point where the editor transitions from *cautiously
using the tool the dev gave them* to *operating confidently and
starting to explore*. They cross from "this is the tool I have to use"
to "this is the tool I want to use."

Decision crystallises at 2-3 pages of accreted experience, signalled
by power-feature uptake. The subject's framing is precise: the editor
doesn't tip from caution to confidence on a single moment — they tip
*after they've done enough work to feel the mental model in their
hands*, which empirically lands around 2-3 pages. The signal that the
tip has happened isn't introspective ("I feel confident now") but
*behavioural*: the editor starts reaching for *helper features* that
only make sense once you've built enough to have a reason for them.
The copy-to-clipboard example is structurally important because it's a
*second-order* feature — it only matters once you have content worth
copying and reuse-patterns worth exploiting. An editor on their first
page doesn't need it; an editor on their third page is creating their
own templates by duplicating sections that worked elsewhere. The
moment the editor reaches for copy-to-clipboard is the moment they've
stopped treating each page as a fresh problem and started treating
their accumulated work as a *library of solutions they can pull from*.

The 2-3-page threshold has a specific implication for the WPCE's
editor-side design: *the WPCE should be designed to deliver editors to
the 2-3-page experience point as quickly and frictionlessly as
possible*, because that's where the relationship locks in. Friction in
the first three pages is strictly more costly than friction afterwards
— friction in the first three pages prevents the crystallisation;
friction after the crystallisation is tolerated because the editor has
already committed. The starter kit's role at the editor's pre-
onboarding (Finding 7-revised) does exactly this work: it lets the
editor *start their experience with content already in place*, so
their first three pages of real work happen on top of a foundation
rather than from scratch.

The 2-3-page threshold also feeds back into the editor-as-advocate
channel from Finding 18: an editor who has crossed the crystallisation
point is a credible advocate (they've felt the model click, they've
started building practice, they have stories about specific moments
where the tool helped); an editor who hasn't crossed it (still on
their first page, still consulting the dev for every decision) is *not*
an advocate (they can't honestly recommend a tool they haven't yet
mastered). The marketing/positioning consequence is that *editor
advocacy is a delayed channel* — it activates after the editor has
done substantive work, not at the moment of first encounter. The WPCE
shouldn't expect editor-advocacy signal early in deployments; it
should expect it after editors have built 2-3 pages of real content
per editor.

Dev calibration is *reinforcement-not-dictation*, with the WPCE's
section-mental-model letting the dev step back earlier than other
editing tools allow. The subject's description corrects an asymmetry
in my framing — I had implied the dev should be "available but not
jumping in" (passive availability), and the subject's framing is more
active: the dev should be *watching*, *reaffirming thinking*, and
*pointing out missed elements*, but not *dictating*. This is *active
reinforcement* of the editor's own exploration. The contrast the
subject drew with dictating-devs is important: a dev who just shows
the editor what to do without explaining *why* produces an editor who
can imitate but can't *reason* about the system. Imitation without
understanding fails the first time the editor encounters a situation
that doesn't match what they were shown — they have no internal model
to extrapolate from, only memorised steps. The reinforcement posture
builds *the editor's own model* rather than transferring the dev's
model wholesale, which is what makes the editor's eventual independence
possible.

The WPCE's section-mental-model bet supports this dev calibration in a
specific way: *because* the mental model is single and coherent, the
dev can teach the model once and then trust the editor to extrapolate.
A dev teaching a Gutenberg-blocks editor has to teach many independent
concepts (block types, block-within-block patterns, block-settings
panels, reusable blocks, patterns, templates) and the editor's ability
to extrapolate from one concept to another is limited because the
concepts don't share a unified model. A dev teaching a WPCE editor
teaches the section concept and the field-types-within-sections
pattern, then the editor extrapolates everything else from that
foundation. The dev's *teaching load* is lower because the *model
load* is lower.

The dev-calibration finding has a positioning consequence worth
recording: the WPCE should be honest with devs about this calibration
discipline. The reinforcement-not-dictation posture isn't natural for
every dev — some devs default to dictating because it's faster in the
short term — and the WPCE's editor-empowerment bet requires devs who
can hold the reinforcement posture during the editor's first sessions.
Marketing material aimed at devs should probably name this expectation
explicitly: "this tool works best when you let the editor explore with
you available, rather than walking them through every step." Devs who
recognise themselves in that framing become natural fits; devs who
don't may adopt the WPCE but produce editor outcomes that don't match
the tool's bet because their teaching posture undermines the editor's
mental-model formation.

## onboarding

The editor's onboarding is co-occurring with decision rather than
sequential — the editor's "onboarding" is essentially the first 2-3
pages of real work that produce the crystallisation. The first-success
and first-friction questions are about what happens *inside* that
crystallisation window rather than at a clean before/after threshold.

Editor first-success is *reflective-not-immediate*, crystallising on
completion of an internally-set goal. The subject's framing inverts
how I had been modelling success — editors don't feel success *as
it's happening* because they're in the work, focused on the next step.
Success is *retrospective*: the editor sets themselves a goal (often
arbitrary: "I'm going to create my first design using these sections"),
works toward it, and *only when they look back at what they've
accumulated* do they recognise the success. The success isn't an
event; it's a *frame the editor places around accumulated experience
after the fact*.

This has a specific implication for how the WPCE supports first-
success at the design level. The tool can't *produce* the success
moment — the editor produces it themselves by setting a goal and then
reflecting on completion. What the WPCE *can* do is make the reflection
moment more available and more rewarding. Two concrete moves this
suggests: *make the "what I've built" view easily reachable* (the
editor needs to be able to step back and see what they've accumulated
— a project overview, a page-list with thumbnails, anything that lets
the editor literally see their own work as a coherent body rather
than as a current task; tools that bury the broader view behind
navigation friction prevent the reflection moment from happening); and
*support the goal-setting frame implicitly* (some editors set goals
naturally, others don't — the WPCE can suggest small completion-frames
like "create your first page," "duplicate a section to make your
second page," "use a template to build a third page" that give editors
who don't naturally goal-set something to complete and then reflect
on; this isn't a tutorial or gamification but *frame-scaffolding* that
lets the natural reflection-on-accomplishment loop activate).

The single-page exception the subject carved is worth recording: *for
a single page, the live preview is the first-success moment*. This is
consistent with the reflective-success pattern — a single page is
small enough that the editor doesn't need to set a separate goal-frame
for it; the live preview *is* the reflection-on-completion at small
scale. The reflection-on-accumulated-work pattern activates when
accumulation is meaningful (multiple pages), and the live-preview-as-
success pattern operates when the work is small enough to be its own
frame.

The copy-to-clipboard moment on the *second page* is structurally
distinct: this is the editor's first experience of *leverage*. The
first page taught them what the tool does; the second page lets them
*reuse the first*. The experience of "I'm building faster because I
already built this" is a different kind of success than completion —
it's *velocity-success*, and it converts the editor from "I can use
this tool" to "this tool is making me faster than I would have been."
The two successes are sequential and complementary: completion-success
(single page) → velocity-success (second page, via clipboard) →
reflection-success (2-3 pages, via stepping back to see the body of
work). This three-stage success pattern is structurally interesting
because it locks tightly to the decision-crystallisation finding — the
crystallisation at 2-3 pages happens *because* the editor has
experienced all three success types by then. A tool delivering any one
of these without the others would have weaker crystallisation; the
WPCE's bet is to deliver all three within the editor's first 2-3 pages.

The blank-screen problem is the universal-creative-endeavour first-
friction, and the WPCE's section-selector mitigates but doesn't
eliminate it. This is a clean structural finding: the blank-screen
problem isn't specific to the WPCE; it's *the first hurdle of any
creative tool* and it's *constitutive* of how creative work begins.
Writers face it at the empty document; designers face it at the empty
canvas; editors face it at the empty page-builder. The friction is not
a tool failure — it's the inherent cognitive cost of generating
something from nothing.

The mitigation pattern the subject named ("we always need to come up
with ideas before starting at the blank sheet so you have something to
grasp for") is the *general* answer: the editor needs an *intent*
before they need a tool, and the gap between "what do I want this
page to be" and "let me start building it" is where the blank-screen
friction lives. This is partly outside the WPCE's design surface — the
editor's content strategy, briefing, or design reference is what
supplies the intent — but the WPCE does specific *grasping-aid* work
through the section-selector: *images for the sections* (visual
recognition is faster than reading; an editor scanning the selector
with an idea in mind can pattern-match images to intent faster than
reading section names), *descriptions* (for sections whose visual
doesn't uniquely identify them, the description disambiguates), and
*tags for filtering* (narrows the option-space when the editor has a
category of intent before they have a specific section in mind).
These three together do grasping-aid work — they help the editor move
from intent to first-section-choice with reduced cognitive cost.

The dev's role in mitigating blank-screen friction is also worth
recording: *the dev curates which sections are available* for the
editor, and a dev who has built a thoughtful section vocabulary for
the project lowers the editor's blank-screen friction more than a
dev who has registered every available section. A curated section-set
means the editor's option-space is bounded to the project's actual
needs, which reduces choice-cost and increases the relevance of each
option. This is the dev's *agency-distribution* responsibility at the
editor-side: the dev decides what the editor *can* choose from, and
thoughtful curation makes the editor's choosing easier.

The blank-screen friction also pairs interestingly with the visible-
options bet from the consideration stage. The WPCE shows all options
on display — which is good for *mastery* (the editor can survey the
full option-space) but is *exactly the condition that creates the
blank-screen friction* (the editor faces a full inventory of choices
with no built-in narrowing). The grasping-aid mechanisms exist
precisely to *re-narrow* the visible-but-overwhelming option-space at
the moment of choice. The bet is internally coherent: show everything
to support mastery, but provide narrowing mechanisms at the moment the
editor needs to choose. The narrowing happens *at the point of use*
rather than by hiding options *at all times*.

## use

The use-stage findings produce the most structurally distinctive
finding of the editor pass: a three-stage deepening progression that
mirrors identity's design values at the editor tier.

Editor deepening progresses through *pro-feature-revelation*,
*leverage-compounding*, and *tool-invisibility* in sequence. Pro-
feature-revelation is the editor *understanding why* pro features are
useful through accumulated experience, not through being told. The
subject's global-sections example is precise: the value of "edit in
one place, propagate to many" is *invisible* to an editor on their
first page (they don't yet have multiple pages to propagate across)
but *obvious* to an editor maintaining a 10-page site (they've felt
the pain of editing the same content in many places). Pro features
sell themselves through use, not through marketing. This locks back to
the free-to-pro funnel finding (Finding 9): *experienced* editors
become the natural pro-conversion population because they've felt the
friction the pro features remove. The marketing implication: pro-
feature messaging aimed at experienced editors can be specific and
pain-relief-framed ("stop editing your header in 12 places"), while
marketing aimed at new editors should not lead with pro features at
all because the value isn't yet legible to them.

Leverage-compounding is the editor moving from copying *sections*
(second-page copy-to-clipboard) to copying *large sections of pages*
and *duplicating-and-modifying* whole pages. The leverage *compounds*:
each piece of work the editor has already done becomes raw material
for the next piece. New pages aren't built from scratch; they're built
from accumulated patterns. The editor's velocity increases not because
they're getting faster at building from scratch but because they're
*building less from scratch*. This is the editor's version of the
dev's pattern-library accumulation, operating at the content level
rather than the code level.

Tool-invisibility is the highest deepening stage. The editor "doesn't
think too much about the tool and focuses on the task at hand." This
is the tool *disappearing into the work*. The editor isn't using the
WPCE anymore; they're *doing their content work*, and the WPCE is the
medium through which that work happens. This is the same pattern
identity called *invisible-at-mastery* at the dev tier (the WPCE
becomes invisible to the dev once they've internalised it) appearing
at the editor tier. The editor and the dev converge at the same end-
state: the tool becomes transparent to the work.

The cross-category lock with identity is exact and worth surfacing in
synthesis: *invisible-at-mastery is a cross-tier WPCE design value*,
not a dev-specific one. The WPCE's bet at every tier is for the tool
to *recede into the background* as the user gains mastery. This is a
structurally distinctive bet — many tools want to be *more present*
as the user goes deeper (they reveal advanced features, surface power-
options, demand more attention to unlock more power), while the WPCE
wants to *become more transparent* as the user goes deeper. Mastery is
the tool getting out of the way, not the tool revealing more of
itself.

The "you can be more confident when there is a gap and you want
something new" finding is the *advocacy bridge*: a confident editor
who recognises a gap doesn't just live with it — they *ask the dev for
a new section or an extra option*. This is the editor moving from
passive user to *active collaborator in the system's evolution*, which
is the highest form of editor-side engagement and the predicate for
the editor-as-advocate channel. An editor filing requests for system
extensions has internalised the WPCE as *their tool*, not just the
tool they were given.

Editor stagnation/erosion risk is overwhelmingly *dev-curatorial*, not
WPCE-design — and section-vocabulary-drift is the specific failure
mode. The subject's correction to my framing locates the real erosion
risk somewhere structurally different from where I'd hypothesised it:
*the dev's curation of the section vocabulary over time*, specifically
when the section-set accumulates *unmanaged drift* during site
refreshes and rebuilds. The failure mode the subject described is
precise: a site gets partially refreshed; new section-versions are
built for the refreshed parts; old sections must be kept because old
pages still use them; the editor now faces a *mixed vocabulary* where
some sections are for the new design language and some are for the
old. The editor can't easily tell which to use for new work — they
have to remember the rule, ask the dev each time, or guess. This is
*cognitive tax that compounds over years* and produces exactly the
kind of slow erosion that ends editor-relationships not with a moment
of failure but with a gradual loss of confidence.

The structural source of this erosion is *not* the WPCE — it's *the
dev's curatorial discipline*. The WPCE provides mitigations (the
category system, allowing old sections to be moved to a separate
category like "legacy" or "deprecated") but those mitigations require
the dev to *actively manage the vocabulary over time*. A dev who
builds a site and never returns to clean up the section-set leaves
the editor with accumulating mess. A dev who treats section-vocabulary
as something that *evolves and needs maintenance* keeps the editor's
experience clean.

This finding has two structural consequences. *The WPCE's editor-
erosion risk lives in the dev's hands, not the WPCE's design* — this
is consistent with the agency-distribution-by-design pattern from
identity; the dev has agency over the editor's experience through
curatorial work, and the WPCE's bet is to give the dev the tools to
manage that experience well rather than to remove the dev's
responsibility for it. *The WPCE should probably surface this
responsibility explicitly to devs* — the dev who treats the section-
set as set-it-and-forget-it will produce editor stagnation; the dev
who treats it as vocabulary needing periodic curation will produce
editor deepening. This is operational discipline (parallel to the
dev-tier bug-response-velocity and editor-UX-iteration findings from
v1's use stage) that can't be designed-away but can be taught and
surfaced. Marketing material aimed at devs should probably name the
section-vocabulary-management discipline as part of the WPCE's
operational commitments.

The two findings together (deepening and erosion) give the editor's
use-stage relationship a clear shape: *the WPCE provides the design
conditions for deepening and the mitigations for erosion, but the
editor's eventual outcome depends substantially on the dev's
curatorial discipline over time*. An ideal dev produces an ideal
editor outcome; a careless dev produces an eroded editor outcome
regardless of the WPCE's design quality. The WPCE is a necessary but
not sufficient condition for the editor's long-term relationship —
the dev's curatorial work is the other half.

## advocacy

The advocacy findings make the editor-to-dev and editor-to-editor
channels concrete and locate the structural bottleneck for converting
editor advocacy into actual adoption.

Editor advocacy is *comparison-anchored*, not feature-anchored. The
editor's natural recommendation story isn't "this tool is great" but
"this tool is *better than X*" or "I can do this in WPCE that I
couldn't do in Y." The contrast *makes the value legible* — without
it, the editor can't articulate what makes the WPCE distinctive
because their current experience is just the baseline of how things
are. This is the editor mirror of the dev's *idea-led-over-direct-
comparison* discipline at consideration (Finding 8), but operating
*inversely*. For the dev at consideration, comparison-tables-as-
primary-content fails because they cede ideational framing to the
incumbent and produce cognitive load. For the editor at advocacy,
comparison-as-the-recommendation-frame *works* because the editor
doesn't need to differentiate ideas, they need to convey *experiential
difference* — and the easiest way to convey experiential difference is
to compare against the shared baseline both the recommender and the
recipient know.

A practical consequence: editor-facing content should *enable
comparison talk* rather than avoid it. Not feature-matrices (those are
dev-stage tools), but *experiential contrast vignettes*: "in ACF
flexible content you have to add a section by clicking through nested
menus; in the WPCE you pick from a visual gallery." The editor
recommending the WPCE can then point a peer at these vignettes and
the peer recognises *the pain they currently have* and *the relief the
WPCE offers*. The dev-tier idea-led-positioning and the editor-tier
comparison-recommendation aren't contradictory — they operate at
different stages and serve different jobs. Idea-led-positioning
establishes the WPCE's distinctive frame at dev consideration;
comparison-vignettes serve editor advocacy after the editor has lived
the experiential difference.

The condition for the contrast-frame to activate is *the editor having
experienced the contrast*. Editors who've only used the WPCE (their
first agency project after college, say) can't recommend through
contrast because they have no baseline to contrast against. The most
effective editor advocates are *editors who've experienced other tools
and then experienced the WPCE* — the contrast lives in their direct
experience. The WPCE may benefit *more* from advocates with mixed
prior tooling than from advocates who've only ever used the WPCE.

The editor's recommendation surface is *multi-form and editor-curated*.
"Examples of their own work if they can, marketing site, videos, ask
for a demo to be set up by the dev" — the editor's recommendation
isn't a single artefact but a *toolkit of evidence the editor selects
from depending on who they're talking to and what's available*. The
interesting structural piece is *examples of their own work* leading
the list. This positions the editor's *own portfolio of WPCE-built
pages* as the *primary* recommendation artefact, with marketing
materials as supporting reference. An editor saying "look at this page
I built" carries more weight than an editor pointing at a WPCE
marketing page, because the editor's own work demonstrates *experiential
competence with the tool* — proof that the editor could build this
and therefore the recipient could too. The recommendation chain is:
editor recommends → recipient sees editor's work → recipient
recognises "I could build this if I had that tool" → recipient
becomes interested.

This has a specific design consequence: the editor's own work needs to
be *recommendable as evidence*. The editor needs a clean way to point
a peer at a live page they built and say "this was made with the
WPCE." This is structurally easy if the editor's work is on a public
client site (the URL is the evidence) but harder if the editor's work
is on a private or staging environment. A *sandbox or public-demo
environment* the editor could use to share examples beyond what their
own clients permit might be a useful editor-side tool, though the
deferral-to-later quality of Finding 17 (deliberate advocacy
mechanics) applies here too.

The "ask for a demo to be set up by the dev" path bridges editor-
advocacy to the dev-as-gatekeeper finding next, and consolidates the
editor-dev advocacy chain: the editor recommends the WPCE, the
recipient asks for a real demo, the demo gets done by *the recipient's
dev* (or by the recommending editor's dev showing the recipient's
dev), and the dev's involvement becomes the conversion catalyst. The
editor's recommendation isn't the conversion event; it's the *trigger
that gets the dev into the conversation*.

Dev-as-gatekeeper friction is real, and the mitigations are *direct-
comparison content* + *migration tooling*. The subject's reframing of
this friction is structurally clean. The dev-as-gatekeeper friction
isn't a refusal *because the dev disagrees with the editor's
preference* — it's a refusal *because the dev calculates the cost of
switching and the cost feels too high*. The dev isn't being
controlling; they're being *responsible* about implementation cost.
The mitigations therefore aren't editor-advocacy-improvements (the
editor can't out-advocate a switching-cost calculation) but *cost-
reduction tools that lower the dev's calculation*.

Two specific mitigations and a deferred-decision third surfaced.
*Direct comparisons to ACF* — the dev needs to see how the WPCE maps
to what they already know so the unknown-unknowns of switching feel
smaller. This is consistent with the consideration-stage finding
(Finding 8) that direct comparison should be available as *secondary
reference material* — and the editor-driven advocacy path is exactly
where that secondary material gets used. The editor's recommendation
pulls the dev into consideration; the dev then needs the direct-
comparison material to evaluate switching cost. The two findings
compose: idea-led-foregrounding for the dev's *fresh* consideration,
direct-comparison-as-secondary for the dev's *editor-prompted*
consideration. *An ACF-to-WPCE conversion tool* — the deferred-decision
third. The conversion tool would *directly remove the migration cost*
that gates dev adoption when an editor pushes from a project already
using ACF. This is technically a use-stage migration-discipline
finding (Finding 13) applied to *cross-tool* migration rather than
*within-tool schema-evolution* migration. The same trust-building,
cost-reduction logic applies. *Dev-pedagogical content framed as
comparative* — "a way to show the dev how it's not difficult to
implement compared to X that they have used already." This is
structurally distinct from either marketing material or general
documentation; it's *transition documentation* aimed at devs who are
switching from a known starting point. The WPCE's docs could include
such transition material as first-class content, separate from
greenfield-start docs.

The composite picture: the dev-as-gatekeeper friction is *the
structural bottleneck for editor-to-dev advocacy converting to actual
adoption*. Editor advocacy generates *interest*; whether that interest
converts to adoption depends on whether the dev's switching-cost
calculation tips favourable. The WPCE's design surface for this
conversion isn't editor-side at all — it's *dev-facing transition
tooling and content*. Editor advocacy is the demand-generation
channel; dev-facing transition tooling is the conversion-enablement
layer. The two have to be designed together to make the channel
actually produce adoption.

## integrative pattern — cross-tier design value mirror

The most structurally significant cross-pass finding is the *cross-
tier mirror* between dev and editor journeys. Identity's *invisible-
at-mastery* design value surfaces at both tiers in the same shape:
the dev's mastery makes the WPCE recede into the background of their
agency work, and the editor's mastery makes the WPCE recede into the
background of their content work. The *don't-lose-value* migration
discipline surfaces at both tiers: dev-tier schema migrations preserve
content during evolution; editor-tier lost-values safety net
preserves in-progress work. The *agency-distribution-by-design* pattern
operates across the dev-editor boundary at every stage — dev curatorial
work (section vocabulary, handover quality, reinforcement teaching
posture) distributes agency to the editor; editor competence in turn
distributes agency to the editor's peers through the advocacy channel.

The two journeys are structurally different in shape (toolkit-adoption
vs commissioned-tool-encounter) but share the same underlying design
values. This suggests the WPCE's distinctiveness isn't journey-stage-
specific but operates as a *consistent set of bets* applied differently
at each tier:

- *Bet on single coherent mental models* (dev: composition-over-
  configuration as the unifying frame; editor: sections-as-the-
  composition-unit as the unifying frame).
- *Bet on visible-and-bounded option-spaces* (dev: free-tier-rich
  fully-usable product; editor: all-options-on-display section selector).
- *Bet on don't-lose-value safety* (dev: migration discipline; editor:
  lost-values safety net + optional validation + live preview).
- *Bet on invisible-at-mastery* (both tiers converge here).
- *Bet on agency-distribution-by-design* (dev's curatorial work
  distributes to editor; editor's competence distributes to peer-
  editors and to upward-influence on dev).

These cross-tier design-value bets are the load-bearing material the
foundation-synthesis stage should foreground. They aren't audience-
specific findings; they are *brand-architecture findings* that operate
across audience tiers and frame the WPCE's distinctiveness in a way
that messaging work in the next category should preserve and elaborate.

## session-close notes

The session ran one journey pass (editor) at v2, building on the dev
pass at v1. The structural decision made at v1's Phase 2 to split the
protagonist passes into sibling artefacts held — the dev and editor
journeys are structurally different (toolkit-adoption vs
commissioned-tool-encounter) and the separated artefacts allow the
retrospective to read each on its own terms before composing the
cross-tier picture. The v1 close-notes apply equally to v2: the
multi-modal-refusal pattern, the no-public-repo distribution
constraint, and the migration-discipline-as-cross-category-finding all
remain forward-carry signal for the audience-category retrospective
and the foundation-synthesis stage.

The v2 close adds one further forward-carry signal: the *cross-tier
design value mirror* surfaced in the integrative-pattern section
above. This is a cross-category structural finding that locks dev-tier
and editor-tier journeys to identity's design values, and it should
be foregrounded in the audience-category retrospective as a finding
about the subject's brand architecture rather than about cx-journey
specifically.

---

```yaml
questions-deployed:
  - id: how-does-the-customer-first-encounter-the-brand-or-the-problem
    lens: awareness
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "UX-as-handover-completion-mechanism with section-mental-model as the load-bearing single concept; progressive-disclosure-through-use as editor onboarding philosophy; perceived-UX-difficulty as the WPCE-designable component of receptivity"
  - id: what-does-the-customer-compare-and-how-do-they-evaluate
    lens: consideration
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "visible-options bet contrasts with Gutenberg's hidden-flexibility; comparison-surface varies by editor origin with cross-CMS editors finding the WPCE familiar; visible-safety mechanisms (undo/redo, lost-values, optional-validation, live-preview) create knowable-safety-to-experiment that unlocks engagement-bringer exploration"
  - id: what-tips-the-customer-from-considering-to-committing
    lens: decision
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "editor-decision crystallises at 2-3 pages via power-feature uptake; dev calibration is reinforcement-not-dictation enabled by single-mental-model lowering teaching load; both findings have positioning consequences for the WPCE's editor-side marketing"
  - id: what-does-the-first-experience-feel-like-to-the-customer
    lens: onboarding
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "editor first-success is reflective-not-immediate, with completion-success → velocity-success → reflection-success sequence delivering the crystallisation at 2-3 pages; blank-screen as universal-creative-friction with section-selector grasping-aids (images, descriptions, tags) as the WPCE's mitigation discipline"
  - id: what-does-ongoing-use-feel-like-over-time
    lens: use
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "editor deepening progresses through pro-feature-revelation → leverage-compounding → tool-invisibility, with invisible-at-mastery as cross-tier WPCE design value; editor stagnation/erosion risk is dev-curatorial (section-vocabulary-drift) not WPCE-design, with mitigations available but requiring dev operational discipline"
  - id: what-makes-the-customer-tell-others
    lens: advocacy
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "editor advocacy is comparison-anchored, requiring editors with prior-tool baselines to be most effective; recommendation surface is multi-form with editor's own work as primary evidence; dev-as-gatekeeper friction is switching-cost-driven (not preference-driven) and mitigated by direct-comparison content, ACF-to-WPCE conversion tooling (deferred), and transition documentation"

lenses-touched:
  - awareness
  - consideration
  - decision
  - onboarding
  - use
  - advocacy

skipped-frameworks: []

session-retrospective-notes: |
  Three signals to carry forward from the v1 close apply equally here:
  (1) the multi-modal-refusal pattern surfaced three times in v1 and
  deserves explicit treatment in the audience-category retrospective
  as a finding about the subject not just findings about each lens;
  (2) the no-public-repo distribution model surfaced as a constraint
  not loaded going in and should be carried into future audience and
  messaging work because it changes information-environment
  assumptions for several downstream design choices; (3) the
  migration discipline as funnel feature finding crosses category
  boundaries — it's a use-stage finding but it also affects
  conversion-decision and locks to identity's agency-distribution
  pattern, and is the kind of cross-category finding the foundation-
  synthesis stage should foreground. The v2 close adds one further
  forward-carry signal: the cross-tier design value mirror (single
  coherent mental models, visible-and-bounded option-spaces, don't-
  lose-value safety, invisible-at-mastery, agency-distribution-by-
  design) operates across dev and editor tiers and is a brand-
  architecture finding rather than a cx-journey-specific finding,
  warranting foregrounding at both the audience-category retrospective
  and the foundation-synthesis stage.

re-entry-markers:
  predecessor: "cx-journey-v1.md"
  continuation-point: "second protagonist tier — editor — at same framework; v1 covered the dev tier as a toolkit-adoption journey, v2 covers the editor tier as a commissioned-tool-encounter journey"
```
