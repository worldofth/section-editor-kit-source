# Session: dunford-positioning — wp-component-editor — v1

This session ran the Dunford positioning framework following jobs-to-be-
done in the same workshop, with the JTBD foundation pre-loading dense
material into the competitive-alternatives and value lenses before Dunford
opened. Two framing choices were made explicitly at session opening,
drawing on identity-category material the subject had already produced.
First, the horizon choice: the session positioned for the current
Creator+Caregiver inhabited state from the archetypes work, not the
12-month Explorer+Ruler aspired-direction at the business-owner tier
(`syntheses/identity.md`, Tension 3). The reason given was that positioning
serves as a daily decision filter, and positioning for a future state the
product hasn't yet delivered would smuggle a horizon into the filter and
produce decision-noise. The 12-month Explorer+Ruler direction is held open
as a horizon the foundation synthesis can integrate later. Second, the
register choice: Dunford's idiom is natively cause-and-effect (attribute
X enables value Y for customer Z), and identity's golden-circle work had
landed on potential-and-actualization as the load-bearing register at the
dharma/Why altitude (`syntheses/identity.md`, Tension 1). The session ran
the competitive-alternatives and unique-attributes lenses in cause-and-
effect register because those questions cannot be answered without it,
and flagged the register-shift as a live decision at the value lens
specifically. The value lens then surfaced the register-decision in a way
the subject corrected mid-framework — see the value-lens paragraph below.

The competitive-alternatives lens opened with substantial JTBD pre-
loaded material — Gutenberg, ACF, Drupal blocks, client-built workarounds,
editor-withdrawal-and-escalation, and platform-abandonment had all
surfaced naturally in the JTBD competitive contrasts. The Dunford
competitive-alternatives question consolidated and stress-tested this
material into a named competitive set spanning the dev-tier (ACF+JSON-
export status-quo, Bricks/Elementor/Beaver-Builder site-builders, hand-
rolled custom blocks, Drupal config-sync as platform-leave-alternative,
headless stack as platform-abandonment, flat-file CMS as platform-leave-
alternative) and the editor-tier (lived-with versions of each dev-tier
alternative, plus workarounds, withdrawal, and platform abandonment).
The status-quo probe then confirmed ACF+JSON-export as the Roots-segment-
specific dominant competitor, validated through the subject's own
conversations with other Roots devs. A negative-competitive observation
also landed: Gutenberg-blocks-with-Roots as a minority alternative
pattern, characterised by the subject as "expensive for very little
gain. with lots of issues with frontend quality" — useful because it
specifies what the WPCE is NOT: not "Gutenberg blocks with better tooling
on top". The Gutenberg-blocks-in-Sage cohort is small but loud, and this
artefact records them as a secondary recognition-sell opportunity to a
cohort that has already paid the cost of the alternative path and would
welcome the WPCE as what they were trying to build with Gutenberg-blocks-
in-Sage but could not make work.

The unique-attributes lens produced a ten-attribute list with three
confirmed load-bearing items, one likely-load-bearing fourth, and six
supporting items. The load-bearing trio: co-located config (the section's
config lives next to the template in the codebase, not in a separate CMS
interface or separate JSON file), config-as-source-of-truth (the config
file IS the configuration, not a database-export-snapshot), and schema-
evolution safety (renaming a field does not destroy content; the data
persists and reappears when the name is restored). These three are the
structural triad ACF+JSON-export cannot replicate without becoming a
different product. The likely-load-bearing fourth was upgraded mid-lens
from soft differentiator to structural attribute: data/frontend
separation. The subject pushed back on my Gutenberg-frontend-editing
concession with a sharper differentiation — Gutenberg's editor view
differs from rendered view enough to require frontend-styling
compensation, and some features break entirely because Gutenberg couples
data with frontend rendering. The slider example was concrete: in
Gutenberg, the slider's content is structurally bound to the slider's
visual treatment, so re-presenting the same content as a different
slider requires duplication or forking. In the WPCE, the slide content
is data; the template consuming it is presentation; the same data can
drive three different slider treatments because "the data outlives the
visual choice." This is headless-architecture's data/presentation
separation principle implemented inside a WordPress-native tool, and
deepens the headless-learnings-without-WordPress-abandonment positioning
bet. The subject also added an attribute I had missed entirely: YAML-
schema-driven config authoring with autocomplete — as the dev writes
section config, the YAML schema drives suggestion dropdowns showing
available options. Particularly Roots-segment-aligned because Roots
users already operate in editor environments where schema-driven
autocomplete is the norm for everything else they touch (PHP intelephense,
Tailwind autocomplete, TypeScript types). The full ten-attribute list
with annotations is in the YAML appendix.

The value lens produced a methodologically significant mid-framework
correction that the retrospective-notes record as a structural signal.
The initial value-claim drafts I offered were all dev-tier-primary: "stay
in flow with the codebase", "section configuration as first-class code",
"evolve sections at the pace of your thinking", "content decoupled from
visual treatment". The subject pushed back on this direction: the
primary value is not a dev-tier framing; it is the shared mental model
of sections, which is cross-tier (both editor and dev benefit) and
locks back to identity's golden-circle finding (`syntheses/identity.md`:
"to align the shared mental model of sections within a WordPress
environment so that agency is distributed and flow is promoted across
the levels of dev, editor, and customer"). The corrective restored
identity-coherence and produced a three-level value hierarchy. Primary
(cross-tier): the WPCE aligns the shared mental model of sections
between dev and editor — one structural concept, surfaced through
tier-appropriate views, so agency distributes correctly and both work
in flow. Secondary (dev-tier manifestations): unified section concerns
as co-located data-contract, source-of-truth in version control, safe
schema evolution, cheap replication-with-variation, data/frontend
separation. Tertiary (editor-tier manifestations): scope visible before
exploration, felt-impact-before-publish, safe experimentation that
compounds into gradual mastery. The dev and editor are looking at the
same conceptual object through tier-appropriate surfaces — not two
parallel models the dev has to keep in sync. Tension 1 from identity
resolved cleanly in this corrected hierarchy: the shared-mental-model
claim is the potential-and-actualization-register primary; the per-tier
benefit clauses are the cause-and-effect-register manifestations. Both
registers are present, serving different evaluation purposes (potential-
and-actualization for identity-aligned voice, cause-and-effect for
external evaluation copy). The earlier load-bearing-three unique
attributes are now correctly understood as load-bearing mechanisms that
produce the primary value, not as load-bearing values themselves —
co-located config, source-of-truth, schema-evolution safety, and data/
frontend separation are the four structural mechanisms that make the
shared mental model possible. The value is the mental model; the
mechanisms are why it can be shared.

The target-customers lens narrowed the best-fit segment through three
sharp pushbacks from the subject. The initial candidate (Roots/Sage
developers building client sites with active editorial needs, who care
about agency-distribution at handoff) was simplified by removing the
"active editorial needs" sub-characteristic — the subject's observation
was that modern sites by default have ongoing editorial needs because
SEO and content velocity are baseline expectations, so the brochure-vs-
content-heavy distinction was a false binary. The final best-fit segment
characterisation is two-part: Roots/Sage developers who care about
agency-distribution at handoff. The Sage commitment specifically (not
Bedrock-only) is load-bearing because Sage is where the data-contract
becomes legible at the template; Bedrock is a platform-level commitment
that does not by itself signal alignment with the WPCE's value. The
cross-platform cohort candidates (ex-Drupal devs, ex-headless devs
migrating away) were rejected as too niche to optimise for — devs who
chose WordPress did so for community-and-ecosystem reasons, which is
shared between the maker and the best-fit dev. The anti-segment framing
was the sharpest pushback: my initial candidate (agencies that ship-
and-forget) was rejected on the grounds that such agencies do not
sustain past one or two projects. The subject's correction located the
anti-segment at philosophical-belief rather than commitment-level: devs
who believe in Gutenberg (who have bought the block-editor philosophy:
data-coupled-with-frontend, options-revealed-on-explore, blocks as the
primitive) and site-builder shops (Elementor, Bricks, Beaver Builder —
who give editors dev-level controls deliberately). These are not under-
served versions of best-fit; they are different philosophical bets.
The agency-distribution-care characteristic was confirmed as the
load-bearing best-fit signal — the care that separates Roots/Sage
devs who want the WPCE from Roots/Sage devs who will stay with ACF
and not care that they are staying. The Dunford question on what-
makes-them-care-so-much was recruited within this discussion rather
than deployed as a separate question.

The market-category lens landed at "section system for WordPress" after
testing against five candidates (ACF alternative, section system,
section-management system, headless content discipline for WordPress,
shared mental model layer for WordPress section content). The subject's
reasoning was direct: section system is identity-aligned because it
emphasises the mental-model primitive (sections as the unit-of-thought,
which the identity work confirmed as load-bearing) and everything else
derives from it. ACF-alternative was characterised as "true but not the
point"; headless-discipline as "nice but not the target". The category
choice is coined-but-leveraging-existing-vocabulary: sections are real,
not invented, but the precision of using "section" specifically (rather
than the interchangeable "block" or "component") is the strategic move.
The framing distinguishes cleanly from Gutenberg-block-philosophy and
site-builder-philosophy without naming either — both anti-segments self-
exclude from a section-system framing because their primitive is
different (blocks for Gutenberg, visual elements for site-builders).
Marketing copy that leads with "section system" sets evaluation
criteria favouring the WPCE's strengths (cross-tier value, mental-model
alignment, agency-distribution-by-design); marketing copy that leads
with "ACF alternative" or "page builder" inherits evaluation criteria
that miss the WPCE's structural distinctness.

Two notes carried into the artefact for downstream traceability rather
than recorded only in retrospective-notes. The Bricks+ACF integration
suggests a future configuration where the WPCE provides the data-
contract layer and Bricks provides the visual-builder layer, with
agency-distribution solved by architectural separation between data and
visual layers. The Bricks-believer dev remains anti-segment as a full-
stack adopter; the Bricks-as-visual-rendering-on-top-of-WPCE-data
configuration is structurally aligned with the WPCE's data/frontend-
separation principle and is held open as a later-stage positioning
slice. The product rename intent — "wp-component-editor" is the current
name; the subject has flagged that "component" vocabulary is legacy and
"section" is the load-bearing primitive going forward; the rename will
land through a separate branding-framework exercise downstream. This
artefact's references to "wp-component-editor", "WPCE", and "the
component editor" should be read as references to the product that
will carry a section-based name post-rename.

The Dunford foundation is now solid: primary competitor ACF+JSON-export,
secondary cohort Gutenberg-blocks-in-Sage; load-bearing unique-attribute
trio (co-located config, source-of-truth, schema-evolution safety) plus
data/frontend separation; value hierarchy with shared-mental-model
primary, dev-tier manifestations secondary, editor-tier manifestations
tertiary; best-fit segment Roots/Sage developers with agency-
distribution-care; market-category "section system for WordPress".
Cross-category locking with identity is dense: golden-circle's mental-
model alignment is now the Dunford primary value; archetypes'
Creator+Caregiver inhabited state is the positioning horizon; agency-
distribution from golden-circle is the best-fit-segment characteristic.
The three-word-brief session can open against this foundation with the
brand-character work informed by the section-system positioning and the
shared-mental-model value hierarchy.

---

```yaml
questions-deployed:
  - id: what-would-customers-do-without-you
    lens: competitive-alternatives
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Competitive set named across dev-tier (ACF+JSON-export, Bricks/Elementor/Beaver-Builder, hand-rolled custom blocks, Drupal config-sync, headless stack, flat-file CMS) and editor-tier (lived-with versions, workarounds, withdrawal-and-escalation, platform abandonment); much pre-loaded by JTBD competitive contrasts"

  - id: status-quo-as-the-real-competitor
    lens: competitive-alternatives
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "ACF+JSON-export confirmed as Roots-segment status quo through subject's own conversations with other devs; Gutenberg-blocks-in-Sage as failing minority alternative ('expensive for very little gain, lots of issues with frontend quality') — locates what the WPCE is NOT and identifies a secondary recognition-sell cohort"

  - id: what-you-have-that-alternatives-lack
    lens: unique-attributes
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Ten attributes mapped: 1) co-located config, 2) config-as-source-of-truth, 3) schema-evolution safety, 4) cheap section-replication-with-variation, 5) section-scope-visibility for editors, 6) live-preview as learning mechanism, 7) agency-distribution-by-design at handoff, 8) progressive-disclosure pedagogy, 9) data/frontend separation, 10) YAML-schema-driven config authoring with autocomplete. Load-bearing trio confirmed (1, 2, 3); data/frontend separation upgraded from soft differentiator to likely-load-bearing fourth via slider example; YAML-schema-authoring added mid-lens as supporting attribute the subject surfaced"

  - id: so-what-does-that-enable-for-customers
    lens: value
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Mid-framework value-hierarchy correction: dev-tier-primary framings rejected in favour of shared-mental-model-of-sections as primary value. Three-level hierarchy: cross-tier shared-mental-model primary, dev-tier benefits secondary (manifestation), editor-tier benefits tertiary (manifestation). Restores identity-coherence with golden-circle. Tension 1 resolves: potential-and-actualization-register primary, cause-and-effect-register manifestations"

  - id: who-gets-the-most-value-fastest
    lens: target-customers
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Best-fit segment narrowed to Roots/Sage developers who care about agency-distribution at handoff. Two characteristics, not three — 'active editorial needs' sub-characteristic dropped because modern sites by default have ongoing editorial needs. Cross-platform cohorts (ex-Drupal, ex-headless) rejected as too niche. Anti-segment recharacterised as philosophical-belief-based (Gutenberg-believers, site-builder shops) not commitment-level-based"

  - id: what-makes-them-care-so-much
    lens: target-customers
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Recruited in the segment-narrowing dialogue: agency-distribution-care confirmed as the load-bearing best-fit characteristic separating Roots/Sage devs who want the WPCE from same-stack devs who will stay with ACF and not care. Not deployed as a separate question because the answer landed in Q13's discussion"

  - id: what-mental-shortcut-does-the-customer-use
    lens: market-category
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "'Section system for WordPress' landed as the market-category. Coined-but-leveraging-existing-vocabulary: sections are real, not invented; precision of 'section' specifically (vs interchangeable 'block' or 'component') is the strategic move. ACF-alternative ('true but not the point') and headless ('nice but not the target') rejected. Sections-as-mental-model-primitive carries the category and lets anti-segments self-exclude"

lenses-touched:
  - competitive-alternatives
  - unique-attributes
  - value
  - target-customers
  - market-category

skipped-frameworks: []

session-retrospective-notes: |
  Four methodological signals from this session worth flagging.

  1. Value-hierarchy correction mid-framework. The initial value-lens
  framings were all dev-tier-primary ("flow with the codebase", "section
  configuration as first-class code", etc.). These were identified
  mid-framework as leaking away from identity-coherence and corrected to
  a three-level hierarchy: shared-mental-model-of-sections primary
  (cross-tier, identity-aligned), dev concerns secondary (manifestation),
  editor concerns tertiary (manifestation). The methodological signal is
  structural: Dunford's idiom (attribute-to-value translation per tier)
  tempts toward tier-primary value claims, and identity-alignment
  requires actively pulling against that pull. Future Dunford sessions
  for subjects with multi-tier audiences should hold the cross-tier
  value as the primary frame from the start, not derive it after a
  per-tier-first detour.

  2. Anti-segment framing — philosophical-belief, not commitment-level.
  My initial anti-segment candidate (agencies that ship-and-forget) was
  pushed back because "an agency like that can really exist for more
  then 1 or 2 projects" — commitment-level anti-segments do not sustain
  as marketable distinctions. The corrected anti-segment framing is
  philosophical-belief-based: Gutenberg-believers (who have bought the
  block-editor philosophy) and site-builder shops (Elementor, Bricks,
  Beaver Builder — who give editors dev-level controls deliberately).
  These are not under-served versions of best-fit; they are different
  philosophical bets. Useful retrospective signal for how anti-segments
  should be characterised in future Dunford sessions.

  3. Bricks+ACF integration as future-direction. Bricks was classified
  as anti-segment in the target-customers lens, but the existence of
  Bricks+ACF integrations suggests a future configuration where the WPCE
  provides the data-contract layer and Bricks provides the visual-
  builder layer. The Bricks-believer dev would still be anti-segment as
  a full-stack adopter, but a "Bricks-as-visual-rendering-on-top-of-
  WPCE-data" configuration is structurally aligned with the WPCE's
  data/frontend-separation principle. Held open as a later-stage
  consideration, not in scope for current positioning.

  4. Product rename context. This artefact refers to the product by its
  current name "wp-component-editor" pre-rename. The subject has flagged
  that the "component" vocabulary is legacy and "section" is the load-
  bearing primitive going forward; the rename will be carried out
  through a separate branding-framework exercise downstream. Worth
  recording so this artefact remains re-readable after rename — any
  reader encountering "wp-component-editor" or "WPCE" in this prose
  should understand it refers to the same product that will be renamed
  to a section-based name through a future branding pass.

re-entry-markers: null
```
