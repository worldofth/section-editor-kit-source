# Session: value-proposition — wp-component-editor — v1

This value-proposition session continues the messaging category for the WP
Component Editor subject, with the **dev as customer** (matching the dev-as-
hero protagonist choice from `storybrand-v1.md`) and the editor's well-
served experience positioned as one of the dev's gains rather than as a
parallel canvas. The session ran across all six canvas lenses with high-
confidence answers throughout.

The session benefited from unusually rich prior synthesis material — the
storybrand findings sharpened the customer-jobs / customer-gains material
at the attention-and-articulation altitude before this session opened, and
positioning's Dunford five-component bet locked the Value Map side to
concrete competitive differentiators. The free/paid split was corrected
mid-session by reading `build-profiles/free.yaml` and
`build-profiles/premium.yaml` against the maker's intent for v1 release;
that split is recorded here as **provisional and subject to refinement
before launch** rather than as a finalised positioning bet.

## customer-jobs — functional, social, emotional

The dev's **functional job** is to build and maintain WordPress frontend
sections such that the sections are fully articulated (data + frontend +
editor UI + mental model), source-of-truth-controlled (git-versioned,
declarative, free from database-state drift), schema-evolution-safe
(changeable over time without breaking content or requiring per-site manual
repair), and editor-usable (the editor can understand and operate the
sections without confusion). Positioning's JTBD work
(`syntheses/positioning.md`) had already located the dev's ongoing-craft
job at the concern-unification, source-of-truth-not-copy, agency-
distribution-by-design, invisible-tool-at-mastery destinations; this
session restated the functional job to lock the foundation before pushing
into the social and emotional layers where the canvas's value lives.

The dev's **social jobs** operate across five recognition-surfaces. The
dev wants to be seen by **peers** (other Roots/Sage devs, the broader
frontend dev community) as someone whose work is structurally sound and
whose section-articulation discipline produces maintainable systems. By
**designers and PMs** as the dev who carries the design's intent through
to implementation faithfully — who doesn't drop discovery work on the floor
at the implementation boundary, who keeps the designer's articulation
alive across the build. By **clients** (or by the agency's clients if the
dev is in an agency engagement) as the dev whose work doesn't get watered
down, whose sections retain meaning over the life of the engagement, whose
investment pays off rather than eroding. By **editors who operate the
site** as the dev who built something I can understand, who didn't dump a
complicated CMS on me and walk away, who treated my mental model as
something worth designing for. And by **AI collaborators** — a new and
increasingly load-bearing recognition-surface that surfaced in storybrand's
character lens — as a dev who articulates concerns clearly enough that AI
becomes a high-leverage implementor rather than a hindered one.

The dev's **emotional jobs** centre on five felt-states the dev is reaching
for. The dev wants to feel **in flow** rather than constantly bridging
concerns — the cognitive load of the minutia released so attention can
move to the meta-whole. The dev wants to feel like a **steward of meaning
rather than a witness to its erosion** — moving out of storybrand's
practiced-acceptance internal-layer register and into a state in which the
dev's investment in articulation lands. The dev wants to feel **confident
in handover** — when the section moves from the dev's hands to the
editor's, to the maintainer's, to the AI collaborator's, the dev feels the
articulation is sufficient rather than that it was always going to leak.
The dev wants to feel **craft is becoming sharper over time** rather than
running to stay in place. And the dev wants to feel **proud of the work
shipped** — that what they built is worth talking about, worth using as a
portfolio piece, worth recommending to a peer.

Load-bearing ranking: the *flow / freed-cognitive-bandwidth* emotional job
and the *peer-and-designer recognition for value-stewardship* social job
are primary; the *AI-collaborator recognition* social job is forward-
looking but increasingly load-bearing; the rest sit as incidental texture
that contributes to but doesn't drive the BrandScript.

## customer-pains — obstacles, negative outcomes, risks

The pain inventory organises across Osterwalder's three pain categories —
obstacles (things that prevent or impede the job), negative outcomes (what
goes wrong when the job goes badly), and risks (what the customer fears
might happen) — and cross-references the empathy-map work's three-way pain
map (`syntheses/audience.md`: tool-shaped, organisational, intrinsic).

The **obstacles** cluster: section concerns split across technologies (data
in ACF / database, frontend in template / partial, editor UI documented
elsewhere or not at all, mental model lost across the gaps); no source-of-
truth for ACF field groups (config lives in the database, JSON export is
best-effort and can drift, git history doesn't capture field-group changes
meaningfully); schema evolution requires manual per-site repair (changing
a section's structure across multiple sites requires touching each site
individually, with risk of breaking content); Gutenberg-blocks coupling
data to templates (the data model and the rendered template are entangled
in a way that makes the section's data shape non-portable); ACF Pro / Pro-
Plus pricing (sections-as-paid-add-on locks basic section capability behind
tiered paywalls — adjacent rather than load-bearing); round-trip friction
(ACF + JSON export requires manual export-after-every-change, JSON-as-
secondary-truth, no live-coding workflow — adjacent); **toolkit makes it
difficult for the dev to prioritise good editor UI** (the editor experience
emerges from whatever ACF surfaces by default; nobody designs the editor's
mental model deliberately because the toolkit doesn't reward it — load-
bearing, framed as a dev-pain with the editor's struggle as downstream
consequence); and no language for "section" as a unit of thought in
WordPress (WordPress's native vocabulary is posts / pages / fields /
blocks; the section as a discrete articulable unit doesn't have a first-
class place in the platform's grammar — load-bearing, this is the dunford
market-category move).

The **negative outcomes** cluster: sections lose meaning across handovers
(designer → frontend dev → backend dev, each handover lossy in mental-
model-of-section; the team-that-built feels the value erode — load-
bearing, storybrand problem-layer primary); sections get under-used,
deleted, or ignored because nobody downstream understands what they're
for (the corollary of meaning-loss is value-loss); editor confusion at
handover (the editor inherits a CMS interface with field labels that don't
explain themselves, no understanding of which sections to use when, no
mental model of how the sections fit together); site-rebuild required when
schema changes (the alternative to schema-evolution-safety is rebuild-and-
hope-nothing-breaks); agency-client relationship erodes (the agency does
discovery and design work, the toolkit fails to carry it forward, the
client uses sections in ways that override the original intent, the agency
disengages into maintenance mode — load-bearing, storybrand philosophical
layer); maintainers inherit entropy (the next dev opening the codebase
finds fragments of intent across template comments, outdated JSON files,
ACF field-group labels that no longer match the design); and the team-
that-built feels their work didn't land (the quiet erosion of why-we-did-
the-work as the felt cost — load-bearing, storybrand avoiding-failure
stake).

The **risks** cluster: vendor lock-in (the section system being built on a
proprietary plugin whose pricing, ownership, or roadmap could change —
load-bearing, agreement-plan commitment a); future schema changes will
break content (anxiety about touching schemas because the cost of getting
it wrong is high); editor adoption will stall (fear that the system the
dev builds won't actually be used by editors, that the dev's discipline
will be wasted); AI-collaboration discipline gap (forward-looking risk —
devs who don't develop the unified-articulation discipline will struggle
to use AI as an implementor effectively over the next three to five years);
dev burnout from concern-bridging (the cognitive cost of holding multi-
surface section state across years of work compounds — adjacent); and
section-vocabulary drift during site refreshes (cx-journey-v1's dev-
curatorial pain of vocabulary erosion over the life of the engagement —
load-bearing, addresses the longer time-horizon).

Future-direction pains explicitly **deferred from this inventory as out-
of-scope-for-v1-release**: performance / page-load pains, testing / QA
pains, accessibility-compliance pains, design-system integration pains,
analytics-and-impact-tracking pains. These are noted as future-direction
material rather than removed entirely so the foundation synthesis and
downstream retrospectives don't accidentally re-introduce them as v1
positioning bets when they belong to a later horizon.

## customer-gains — required, desired, unexpected

The gain inventory organises across the three-level spectrum — required
(baseline expectations without which the job isn't done at all), desired
(the dev would explicitly ask for them), unexpected (delighters — the dev
didn't think to ask but recognises the value immediately when surfaced).
The desired layer is where the WPCE's competitive positioning lives; the
unexpected layer is where its deepest differentiation lives.

The **required** gains are the foundation floor: sections render correctly
across pages and posts; editor can add, configure, and order sections;
config survives page reloads and database migrations; plugin doesn't
conflict catastrophically with other plugins; configuration is
comprehensible to a Roots/Sage dev. These are non-differentiating; the
WPCE has to deliver them to be a section system at all.

The **desired** gains are the dunford-trio plus agreement-plan commitments
expressed as concrete gain-claims: co-located config (section's data
shape, frontend implementation, editor UI defined in adjacent files the
dev can hold in attention together); source-of-truth in git (config lives
in version control, history is meaningful, branches model section work,
no database-as-config-state); schema-evolution safety (declarative
migrations, impact-visibility-before-committing-a-change, mass-execution-
with-rollback-confidence — the last being paid); data/frontend separation
(section's data shape decoupled from its rendered template); **the
toolkit makes it operationally possible for the dev to prioritise the
editor's mental model alongside data and frontend** (the toolkit provides
the structural surface; the dev's articulation discipline determines
quality — reframed mid-session from "delivers good editor UI" to "makes
prioritisation operationally possible"); full export and freedom-to-leave
(declarative config can be exported, version-controlled, used
independently); fully-usable free tier; starter kit and worked examples
(lower-friction first-encounter path — adjacent rather than positioning
bet); documentation that explains the why (per storybrand's empathy-as-
load-bearer finding); migration discipline at the dev tier; lost-values
safety net at the editor tier (audience-synthesis cross-tier don't-lose-
value finding).

The **unexpected** gains are where the WPCE's deepest differentiation
lives. Freed cognitive bandwidth → seeing the meta-whole: the gain at the
attention-and-articulation altitude that storybrand's achieving-success
lens surfaced — the dev experiences this not as "the tool is faster" but
as "I can think about the system rather than the bridging-work." Most
tool-marketing operates at the speed-and-efficiency altitude; the WPCE
operates at the attention-altitude. Articulation discipline becomes
operational rather than aspirational: the dev who wanted to articulate
sections fully but couldn't on real timelines discovers that the WPCE's
grammar requires it, so the discipline becomes the default practice. AI-
collaboration readiness as side-effect: using the WPCE develops the
articulation discipline that AI collaboration increasingly requires,
without studying AI-handover-practices separately. The team-that-built
can see their work land: the felt experience storybrand's avoiding-
failure lens named as quiet erosion is replaced by the experience of work
surviving into client-use. The dev's craft becomes its own teaching
surface: articulating sections fully produces artefacts other devs,
designers, editors, and AI collaborators can engage with directly. Brand
content as discovery-output-as-public-articulation: reading the WPCE's
brand content has value to the dev's craft independent of whether they
adopt the tool. Reduced section-vocabulary drift across the site's
lifetime: cx-journey-v1's curatorial responsibility finding —
articulation forces explicit curation rather than letting drift
accumulate.

Two structural observations on the gain inventory. First, the desired-
gains layer is densely populated and well-articulated from prior synthesis
work; this is where competitive comparison happens and where the dunford
trio plus agreement-plan commitments operate as concrete differentiators.
Second, the unexpected-gains layer is **unusually rich** — most tool-
marketing's unexpected-gains list is empty or perfunctory; the WPCE has at
least four unexpected-gains that are genuine differentiators operating at
altitudes the standard feature-comparison-page won't surface unless the
brand content explicitly puts them in view. This is the load-bearing
reason storybrand's transitional CTA (engage with content about why the
WPCE was built) is structurally significant: the unexpected-gain altitudes
are encountered through brand-content reading, not through feature
comparison.

## products-services — the v1 release offering

The products-services inventory was rebuilt mid-session after reading
`plans/future-plans.md` and the `build-profiles/free.yaml` /
`build-profiles/premium.yaml` files; the initial draft was substantially
inaccurate and is discarded in favour of what follows. The split is
recorded as **provisional, subject to refinement before launch**.

**Free tier — authoring layer**: YAML config files as the dev's authoring
surface for component definitions and content type definitions, lived in
version control next to theme files, free from database-as-config-state;
TypeScript types as source-of-truth for YAML schema (React app types
derived into `.schema.json` files; YAML config gets LSP / intellisense /
linting from the derived schemas; config drift detectable at author-time
rather than runtime); CLI scaffolding tool for generating new components
and content types from skeletons.

**Free tier — editor layer**: config builder UI inside the WP admin for
creating and editing component and content-type YAML through the same
modal-driven section-picker the editor uses, with icons / titles / tags /
descriptions for findability; section selector as a field type at the top
of a content type, plus the ability to place sections outside the selector
by default (for page settings); editor UI rendering based on the YAML
schema (sections appear as first-class editor surfaces with their fields,
labels, configuration, conditional logic); block padding adjustment tab
per component (background colour, padding, etc.); conditional fields
based on the value of another field; tabs layout at the component level;
component select view with descriptions and screenshots; raw JSON view on
each edit page so devs can inspect what is actually stored; **live
preview** — per-component update system that pulls in a live preview of
the site while editing, powered by the undo/redo history stack for
selective section replacement (moved into the free tier mid-session from
the build-profile's initial premium gate, per the maker's intent that
live preview operate as a free-tier hook).

**Free tier — field types**: core-fields (text, email, number, url,
password, textarea, select, radio, checkbox, switch, hidden, color,
calendar, datetime, date-range, time, range); compound-fields-free
(block-padding, link); wordpress-media (image, file, gallery); layout-
fields (children, repeater, tabs); advanced-ui (icon); plus wysiwyg via
per-field override (wysiwyg uses WordPress's native rich-text field
inside the WPCE — first-class baseline rather than a tactical hack; the
override exists because the `wordpress-content` group contains both
wysiwyg and oembed and is mostly paid, but wysiwyg is intentionally
free).

**Free tier — schema-evolution safety**: migration list in YAML config
(devs declare field-rename and field-removal migrations alongside the
schema); reconciliation on save (when a page using the updated section is
opened and **manually** saved, the reconciliation step applies the
migration list to update or delete the stored values — this is per-page,
dev-or-editor-driven, *not* automatic site-wide); lost-data interface (a
dedicated surface to view orphaned values left behind by schema changes,
with the ability to act on them; lost-data config carries history of
changes).

**Free tier — storage and integration**: section configuration stored as
JSON in a metafield (standard WordPress metafield storage, exportable /
importable through any normal WordPress plugin — no special export
tooling required because the WPCE's storage is intentionally simple);
WordPress plugin integrations (shortcode functionality at the
integration level; Yoast integration; dynamic data sources for fields
like post-object pulled live rather than baked into config).

**Free tier — performance**: dynamic-import code splitting (fields are
split into always-include and selectively-include; only-when-rendered
fields are loaded via dynamic import to reduce bundle size); feature
flags for build configuration (the build profile system itself).

**Free tier — theme integration**: config loader for theme setup; five
reflow blocks working as a basis for further blocks; frontend rendering
pipeline (section's template is rendered into the page with data passed
from editor configuration); undo/redo history stack for editor state,
powering selective section replacement during preview.

**Brand content surfaces** (not strictly product features but part of the
WPCE's offering per storybrand findings): architectural-reasoning
articles, discovery-output essays, worked examples, maker's own work as
demonstration.

**Paid tier — provisional**: wordpress-relational fields (post-object,
taxonomy, user, menu); compound-fields-premium with Google Maps
integration (address with Google Places autocomplete, map with Google
Maps pin selector, location); oembed; global-sections (the concrete-CMS-
inspired section type — stored centrally in a new table, edited on a
plugin page, surfaced read-only on pages); wordpress-shortcodes field;
mass migration tools (automate the schema-evolution reconciliation
across many pages without the per-page manual visit-and-save step). The
paid-tier upgrade-driver story sharpens once live preview moves to free:
paid is *advanced data modelling for content-heavy / relational sites*
plus *mass migration tooling for site-wide schema evolution at scale*,
not a workflow-improvement gate.

**Upcoming for v1 release (in scope, not yet complete)**: live preview
mk2 (HTML-fragment-scoped init function); starter kit (basic theme with
hero, content-image 50/50, CTA sections); UX cleanup and visual update
(this discovery work is the input); marketing site; marketplace
guidelines review and submission; marketing activities.

**Genuinely future (post-v1)**: complex WordPress fields (image crop
selector by breakpoint, custom map with custom pin selector); API form
fields; ACF-to-config converter; further field types (code/embed,
gradient picker, video compound block, fluid clamp compound for spacing,
matrix/table); further features (field-level diffing for revision
history, REST API for external services, keyboard shortcuts); white-
label option for agencies (genuinely far-future).

## pain-relievers — mechanism-level mappings

The pain-relievers operate at the **structural rather than productivity
altitude**: each reliever describes how the toolkit's structure removes
the conditions that produce the pain, rather than claiming a productivity
metric. This altitude is consistent with the idea-led-marketing register
that audience synthesis named as the right marketing register for this
brand.

The relievers cluster into three categories tightly interlocked but
distinguishable for messaging articulation. The **YAML-as-articulation-
surface cluster** addresses the meaning-loss / handover / source-of-
truth / vocabulary-drift pain cluster: YAML config + co-located files +
raw JSON view + TypeScript-derived schemas + LSP intellisense unify the
section's data, validation, editor UI, and stored state into a single
authoring surface the dev can hold in attention without bridging. The
mechanism: removal of fragmentation across surfaces. The **schema-
evolution-safety cluster** addresses the schema-change / maintenance
pain cluster: migration list in YAML + reconciliation on save + lost-
data interface + TypeScript-typed schemas catching drift at author-time +
mass migration tools (paid). The mechanism: forward-declared safety
infrastructure that catches problems before deploy and applies migrations
safely after. The **editor-experience cluster** addresses the editor-
confusion / adoption-stall / handover-quality pain cluster: YAML-driven
editor UI + section catalogue with descriptions and screenshots + live
preview + the dev's articulation surface forcing explicit editor-UI
thinking. The mechanism: the editor's experience is a direct function of
the dev's articulation work, not a separate downstream task.

Concrete mappings (representative subset; full mappings derived from the
canvas's structure): section concerns split across technologies →
relieved by YAML co-location + raw JSON view; no source-of-truth for
ACF field groups → relieved by YAML in version control + TypeScript-
derived schemas; schema evolution requires manual per-site repair →
relieved (free) by migration list + reconciliation on save + lost-data
interface; relieved (paid) by mass migration tools; round-trip friction
→ relieved by YAML-as-source-of-truth with no export step **plus live
preview giving real-time verification** so the feedback loop on YAML
edits stays inside the authoring flow; editor confusion at handover →
relieved by YAML-driven editor UI + section catalogue + the dev's
articulation directly producing the editor experience, **with the
caveat that the toolkit provides structural surface; the dev's
articulation discipline determines whether the handover is actually
good**; sections lose meaning across handovers → relieved by all of
the YAML-as-articulation-surface cluster mechanisms working together,
with live preview as articulation-verification surface (the gap
between intent-in-YAML and rendered-result is visible in real-time);
agency-client relationship erodes → relieved by the *system as a whole*
operating to preserve value-articulation across handovers (the
philosophical-layer reliever is structural rather than feature-based);
vendor lock-in → relieved by YAML files dev-owned + JSON-in-metafield
storage + open data formats + GPL plugin licensing; AI-collaboration
discipline gap → relieved structurally by the YAML grammar developing
the articulation discipline AI collaboration requires.

A reliever-mechanism worth flagging as load-bearing for the BrandScript:
**live preview as cognitive-bandwidth reliever**. The pain it addresses
is the dev's attention being pulled out of articulation-flow to verify
rendered output through manual reload cycles; live preview collapses
verification into the authoring loop, letting *flow* become operationally
available. This is a free-tier reliever, and is part of why live preview's
move from paid to free matters for the BrandScript: it converts live
preview from a workflow-gating upgrade-driver into a baseline-flow-enabler
that operates at the attention-altitude rather than the productivity-
altitude.

## gain-creators — mechanism-level mappings

The gain-creator mappings have the same mechanism-level discipline as the
pain-relievers. The desired-gain-creators mostly track the dunford-trio
plus agreement-plan commitments expressed as concrete mappings; the
unexpected-gain-creators operate at the attention-and-articulation
altitude as cumulative effects of the system-as-a-whole rather than
single-feature gains.

**Desired-gain mappings** (representative subset): co-located config →
produced by YAML files + TypeScript-derived schemas + raw JSON view + LSP
intellisense; source-of-truth in git → produced by YAML in version
control with git-meaningful diffs at the YAML level; schema-evolution
safety → produced by migration list + reconciliation + lost-data
interface + TypeScript-typed schemas + mass migration (paid); data/
frontend separation → produced by JSON-in-metafield storage + YAML-data-
shape independent of theme template + WPCE rendering pipeline as binding
layer; **editor UI that codifies the section's mental model (reframed:
toolkit makes it operationally possible)** → produced by YAML schema
driving editor UI rendering + section catalogue with icons / titles /
tags / descriptions + conditional fields + config builder UI for
iteration; full export and freedom-to-leave → produced by YAML files
(dev-owned) + JSON-in-metafield storage (standard WordPress export plugins
work) + open data formats; fully-usable free tier → produced by the free-
tier build profile covering everything required for production content
sites; documentation that explains the why → produced by brand content as
discovery-output-as-public-articulation.

**Unexpected-gain mappings** — all operating at the attention-and-
articulation altitude as cumulative effects: **freed cognitive bandwidth
→ seeing the meta-whole** → produced by the structural-protection
mechanisms working together to remove concern-bridging from the dev's
attention; the mechanism is *removal-of-fragmentation*; the gain is
*freed-attention*. **Articulation discipline becomes operational rather
than aspirational** → produced by the YAML grammar requiring full section
articulation + live preview giving immediate verification + TypeScript-
derived schemas catching incompleteness at author-time. **AI-collaboration
readiness as side-effect** → produced by the YAML config as a natural
articulation surface for AI handover + the schema-typed declarative
structure + the lived-with-it experience the dev develops using the
toolkit. **The team-that-built can see their work land** → produced by
the structural-protection-against-meaning-loss mechanisms operating
across the entire chain from articulation to maintenance. **The dev's
craft becomes its own teaching surface** → produced by YAML in version
control as readable artefacts + co-located documentation + the section
catalogue as navigable system + brand content showing the reasoning
structure. **Brand content as discovery-output-as-public-articulation** →
produced by the WPCE's brand publishing the discovery work as public
content; this is the Caregiver-as-architecture pattern at the content-
strategy level.

The **gain-creator altitude split** is itself a finding worth recording.
The WPCE's strongest competitive position is at the desired-gain layer
(dunford trio + agreement commitments) but its **deepest brand-content
position is at the unexpected-gain layer** (attention / articulation /
value-stewardship altitudes). The two layers don't compete; they operate
at different stages of the dev's relationship with the brand. Desired
gains win the comparison; unexpected gains carry the long-term
relationship and the differentiation competitor feature-lists can't
replicate. This sharpens storybrand's transitional-CTA-as-discovery-
output-as-public-articulation finding: the brand-content surface isn't a
nice-to-have; it's the structural mechanism by which the unexpected-gain
altitude becomes encounterable.

## Closing observations

The session produced several findings that the three-word-brief-voice
session and the messaging retrospective will need to engage with: the
three-pain-cluster structure (YAML-as-articulation-surface / schema-
evolution-safety / editor-experience); structural-protection altitude for
relievers rather than productivity altitude; desired-gain-layer vs
unexpected-gain-layer altitude split; the editor-UI gain belongs as
*toolkit-makes-it-operationally-possible* rather than as *toolkit-
delivers-good-editor-UX*; live preview belongs in the free tier
(provisionally) as a baseline-flow-enabler at the attention-altitude;
wysiwyg-in-free-via-override is intentional carve-out (oembed paid,
wysiwyg free); AI-collaboration readiness as side-effect of the YAML
grammar; brand-content-as-Caregiver-architecture at content-strategy
level.

The integrative fit-question (`where-does-the-fit-hold-and-where-does-it-
break-down`) was answered through the lens-by-lens mapping discipline
rather than as a discrete deployment — the pain-reliever and gain-creator
mechanisms make the fit explicit at each pairing. Where fit holds:
desired-gain layer locks tightly to dunford-trio offering; unexpected-gain
layer locks to structural-effect-of-unification. Where fit would need
future calibration: the free/paid split is provisional; final marketplace-
submission split is downstream of this session.

---

```yaml
questions-deployed:
  - id: what-tasks-is-the-customer-trying-to-get-done
    lens: customer-jobs
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "social and emotional jobs comprehensive based on prior frameworks; no additional jobs surfaced; load-bearing ranking flow + peer-and-designer recognition primary, AI-collaborator recognition forward-looking-but-load-bearing"
  - id: what-frustrates-or-blocks-the-customer-before-during-or-after
    lens: customer-pains
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "editor-UI pain reframed as dev-pain (toolkit makes prioritisation difficult) with editor's struggle as downstream consequence; pain inventory comprehensive across obstacles / negative-outcomes / risks"
  - id: what-outcomes-would-make-the-customer-consider-the-job-well-done
    lens: customer-gains
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "future-direction gains (performance, testing, accessibility, design-system integration, analytics) deferred as out-of-scope-for-v1-release; editor-UI gain reframed as toolkit-makes-it-operationally-possible (dev's articulation discipline determines quality)"
  - id: what-do-you-actually-offer-that-helps-customers-get-their-job-done
    lens: products-services
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "products-services inventory rebuilt mid-session after reading future-plans.md and build-profiles/*.yaml; initial draft substantially inaccurate; corrections include YAML+TypeScript-derived-schemas as source-of-truth, free-tier-reconciliation-is-manual-per-page, paid-tier-is-mass-migration; live preview moved to free; wysiwyg-in-free-via-override clarified as intentional carve-out"
  - id: how-does-your-offering-address-the-specific-pains-you-named
    lens: pain-relievers
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "three-pain-cluster structure (YAML-as-articulation-surface / schema-evolution-safety / editor-experience); structural-protection rather than productivity altitude; live preview as cognitive-bandwidth reliever in free tier"
  - id: how-does-your-offering-produce-the-gains-the-customer-wants
    lens: gain-creators
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "desired-gain-layer-vs-unexpected-gain-layer altitude split — desired gains win comparison, unexpected gains carry long-term relationship via brand-content surface; sharpens storybrand's transitional-CTA-as-discovery-output-as-public-articulation finding"
  - id: where-does-the-fit-hold-and-where-does-it-break-down
    lens: pain-relievers
    user-depth-flag: false
    confidence-on-answer: medium
    follow-up-emerged: "fit-question recruited within lens-by-lens dialogue rather than explicitly deployed; fit holds at desired-gain-layer locking to dunford-trio and unexpected-gain-layer locking to structural-effect-of-unification; fit needs future calibration where free/paid split is provisional"

lenses-touched:
  - customer-jobs
  - customer-pains
  - customer-gains
  - products-services
  - pain-relievers
  - gain-creators

skipped-frameworks: []

session-retrospective-notes: ""

re-entry-markers: null
```
