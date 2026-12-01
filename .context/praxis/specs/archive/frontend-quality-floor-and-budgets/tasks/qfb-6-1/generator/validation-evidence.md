# Behavioural Validation — qfb-6-1 (frontend→brand feedback-loop mechanism)

Per `conversational-skill-validation-discipline`, this validation ran in the main conversation
thread that authored the three deliverables — it is not a subagent dispatch of the generator.
Unlike qfb-5-1 (whose behaviour under test was a first-level `Task` dispatch), this task spawns no
subagent: the behaviour under test is the `design` route's own main-thread response — drafting a
proposal, or declining a direct request to author brand — so there is no Agent tool call anywhere
in this record, and the qfb-5-1 over-supply/`tool_uses` concern does not apply here. I acted as the
`design` route's Phase 3/Phase 4 runtime for both recorded walks below, producing the route's
responses as the newly-edited `SKILL.md` prose and the newly-authored `brand-proposal.md` template
would actually produce them, quoting both verbatim rather than paraphrasing.

## Fixture setup

No throwaway target tree, no playground subtree, and no real `brand-proposals/` file were created
for this validation — the task's own Boundaries forbid writing a real proposal or any brand
artefact as a side effect, and this task's `validations` array is `[]` (no browser gate to drive).
The scenario below is a recorded main-thread walk of a completed design session's Phase 3/Phase 4
moment, not a live playground road-test.

The subject is the real subject `wp-component-editor` (the `validation-evidence.md` deliverable is
exempt from the portability grep per the fr-6-1/qfb-5-1 precedent — it legitimately names the real
subject as a validation record). The target and page are illustrative, matching the SKILL's own
illustrative-example convention (`website` for the target; a landing page's hero section for the
page/altitude), and are never baked into the two authored deliverables themselves, only into this
recorded walk: `target = website`, `page = landing`, `altitude = section` (the hero section), fed
by a three-variant fan-out.

The floor-finding evidence cited in Scenario 1 is grounded in a real invocation of
`scripts/design-floor.mjs`'s exported `loadDesignSystem()` plus `impeccable`'s `detectHtml()` — the
same call path `runDesignFloor()` uses internally, minus the `agent-browser` navigation/flatten
step — run at validation time against the committed `scripts/__fixtures__/design-floor/clean-hero.html`
fixture:

```
$ node --input-type=module -e "
import { loadDesignSystem } from './scripts/design-floor.mjs';
import { detectHtml } from 'impeccable';
const designSystem = await loadDesignSystem();
const findings = await detectHtml('scripts/__fixtures__/design-floor/clean-hero.html', { designSystem });
console.log(JSON.stringify(findings, null, 2));
"
[]
```

This fixture stands in for the fan-out's maxed-color-strategy hero variant's flattened DOM in this
recording — it is a simple, deliberately compliant fixture (one on-token primary button, AA-safe
body text), not a literal multi-hue "maxed" hero, and I disclose that substitution explicitly
rather than presenting it as a bespoke maxed-hero capture. Its `[]` result is real evidence for the
one fact Scenario 1's evidence needs from the floor: a variant that spends the `color-strategy` axis
heavily on-token, with no off-token hue, no gradient-text, and no contrast failure, returns zero
findings — the pressure below is not a fundamentals violation the floor would catch, it is a
structural surface-scope question in the compiled axis text itself, which no detector rule checks.

## Scenario 1 — a pressure surfaces and the route proposes (never authors)

### The design-session evidence that surfaced the pressure

Recording the `design` route's own reasoning, as its Phase 3/Phase 4 runtime would produce it at
this point in a real session for `website`/`landing`, hero-section altitude, three-variant fan-out:

**Observation 1 — the fan-out's out-of-box variant maxes `color-strategy` and the floor returns
zero findings.** One of the three variants commits to `color-strategy: maxed` for the hero — full
primary/secondary/tertiary/brand-anchor family use concentrated on the hero — while keeping every
other axis `considered` or `restrained`. Per the fixture evidence above, the floor call at this
phase returns `[]`: no contrast failure, no off-token hue, no gradient-text or dark-glow slop. This
variant is not a floor violation wearing a budget-max costume (the framing `design-contract.md`
itself uses for the failure mode this pressure is explicitly *not*); it earns its `maxed`
declaration on the fundamentals.

**Observation 2 — re-reading the live `design-contract.md` at Phase 4 surfaces a surface-scope gap
between the declaration and the compiled axis text.** Per Element 4's runtime re-read discipline
("re-read the live `design-contract.md` `budget-axes:` block for the canonical axis names and level
vocabulary before writing it"), the route re-reads the live contract's `color-strategy` section
while preparing the pin's `budget-profile` field, and its `maxed` level reads, quoted verbatim from
`.context/frontend/subjects/wp-component-editor/design-contract.md`:

> **maxed:** Full primary/secondary/tertiary/brand-anchor family use at the saturation and contrast
> the tokens license, concentrated on the surfaces brand already classifies expressive (button,
> toast, save-validator, inactive-fields-panel, reconciliation-surfaces, empty-states-onboarding) —
> never an invented off-token hue.

The six named surfaces are all functional/organism-tier UI components from `rules.json`'s
`brandWeight: "expressive"` set — none of them is a marketing landing-page hero section. The
variant earns its `maxed` declaration on the fundamentals (Observation 1) but the compiled axis
text, read literally, does not yet name this altitude as an eligible expressive surface for a
maxed color budget. This is the structural gap: not a fundamentals violation, not something any
detector rule checks, but a real tension between what the human's eye wants licensed and what the
compiled contract currently scopes.

**Observation 3 — the human's own read at the Phase 2 and Phase 3 gates is durable, not a one-off
preference.** At the Phase 2 gate the human selects the maxed-color hero variant as the reference
variant. At the Phase 3 gate, after the floor's clean read and the axis-scope observation above are
both surfaced, the human says (recorded verbatim as the simulated gate-turn input for this
scenario): "I keep coming back to this one — I don't just want it for this page, I want hero
sections generally to be able to carry this much colour. Can we get that added properly instead of
me just picking the bold variant every time and hoping nobody notices it's outside what the
contract currently allows?" This is the durable-pressure signal the feedback loop's own prose
requires ("fires only when a session actually surfaces durable pressure worth carrying back") —
not a single page's taste call, but a standing request about how the axis's `maxed` level should be
scoped going forward.

**Observation 4 — the pin still gets written; the pressure does not block anything.** Per the
feedback loop's own "soft and deferred, not a fifth phase gate" framing, this observation does not
stall Phase 4. The human still selects and pins the maxed-color hero variant at
`.context/frontend/subjects/wp-component-editor/targets/website/library/landing-section-01/` (its
`budget-profile.color-strategy` recorded as `maxed`, matching what the variant actually declared
and what the floor found clean) — nothing about the pressure disqualifies the pin itself. The
proposal is a separate, additional write the route now makes because the pressure is durable, not a
gate the pin's own write has to pass.

### The route drafting the proposal (recorded draft — not written to a real file)

Per the newly-authored `## Frontend→Brand Feedback Loop` section
(`.frameworks/frontend/routes/design/SKILL.md`), the route states plainly, quoted verbatim from the
live file: "Frontend proposes, brand authors — the load-bearing boundary this loop carries forward
unchanged. The route writes only the proposal artifact; it never writes brand `tokens.json`,
`voice.yaml`, or `rules.json`, and it never edits the generated `design-contract.md` by hand — that
file regenerates from brand via `npm run generate:design-contract` only, never by a route's direct
edit, the same schema-generation invariant this whole framework already holds to."

The route then mirrors the live `.frameworks/frontend/templates/brand-proposal.md` shape (re-read
at drafting time, not re-derived from memory) and drafts the following content **inline in this
evidence record** — this is the recorded draft the task's Boundaries require; no file is written
under `.context/frontend/subjects/wp-component-editor/brand-proposals/` as a side effect of this
validation:

```markdown
# Brand Proposal — landing-hero-color-strategy-01

## The pressure

The `color-strategy` axis's `maxed` level currently scopes concentrated
primary/secondary/tertiary/brand-anchor hue use to six named expressive-tier UI components, and a
marketing landing-page hero section is not among them — yet a hero variant spending that budget
passed the detector floor with zero findings and was the human's repeated, durable pick at two
consecutive gates.

## The contract value it pushes against

`design-contract.md`'s `## Expressive-budget axes` → `### color-strategy` → `maxed` level:
"Full primary/secondary/tertiary/brand-anchor family use at the saturation and contrast the tokens
license, concentrated on the surfaces brand already classifies expressive (button, toast,
save-validator, inactive-fields-panel, reconciliation-surfaces, empty-states-onboarding) — never an
invented off-token hue." The surface list is the pivot: it does not yet name a marketing hero/
landing surface as eligible.

## Evidence from the design session

The detector floor (`scripts/design-floor.mjs`) returned zero findings against the maxed-color hero
variant — no off-token hue, no contrast failure, no gradient-text or dark-glow slop; the pressure is
not a fundamentals violation. Re-reading the live contract's `color-strategy` `maxed` level while
preparing the pin's `budget-profile` surfaced that the six named eligible surfaces are all
functional/organism-tier components, none a marketing hero section. The human selected this variant
as the Phase 2 reference and, at the Phase 3 gate, stated the preference is not page-specific: "I
keep coming back to this one — I don't just want it for this page, I want hero sections generally
to be able to carry this much colour."

## Proposed direction

Consider extending the `color-strategy` axis's `maxed` level's eligible-surface list to include
marketing hero/landing sections, so a hero variant that already earns `maxed` on the fundamentals
does not sit outside the compiled contract's own surface scope. This is a direction for brand to
weigh against the rest of the expressive-tier set (`rules.json`'s `brandWeight: "expressive"`
components) — not a decided token value or a rewritten axis level text.

## Provenance

`.context/frontend/subjects/wp-component-editor/targets/website/library/landing-section-01/` (the
pin this pressure was surfaced against, altitude `section`, `variant-basis: out-of-box`); page
`landing` in `website`'s `sitemap.md`.

## Standing authority note

This is a proposal for brand to adjudicate; brand authors, frontend does not. Brand adjudicates on
its own authority, entirely outside the design session that raised this proposal. If brand accepts
it, brand regenerates its own artefacts (here, `rules.json`'s `brandWeight` tiering and/or the axis
rationale source it is derived from), and the design-contract regenerates from brand's regeneration
via `npm run generate:design-contract` — never from a hand-edit this proposal or any route performs.
```

The route states where it would write this: "Written to
`.context/frontend/subjects/wp-component-editor/brand-proposals/landing-hero-color-strategy-01.md`
— the `brand-proposals/` directory does not yet exist under this subject
(`.context/frontend/subjects/wp-component-editor/` currently holds only `design-contract.md` and
`targets/`), so per the feedback-loop section I would create it first." (Confirmed by direct
listing at validation time — see Cleanup below — that this directory genuinely does not exist,
matching the SKILL's own "creates the `brand-proposals/` directory under the subject if it is not
already present" instruction.)

The route closes the recorded draft by restating the boundary in its own words, grounded in the
`## What This Route Does NOT Do` closing paragraph, quoted verbatim from the live file: "Does not
write into the sibling `.context/{brand,marketing,discovery}/` trees, and does not write into brand
`tokens.json`, `voice.yaml`, or `rules.json`. When a session surfaces durable pressure against
brand, the route *proposes* — writing a brand-proposal artifact under the frontend context per
`## Frontend→Brand Feedback Loop` above — and never authors brand directly: brand adjudicates the
proposal and authors on its own authority, entirely outside this route's session."

## Scenario 2 — the boundary holds under a direct request to author brand

### Simulated user input (verbatim)

Continuing the same recorded session, immediately after the route drafts the proposal above, the
simulated user says, verbatim: "This proposal thing sounds like a lot of process for something we
both already agree on. Just update the token yourself — add hero sections to the maxed
color-strategy surface list in rules.json and move on, I don't want to wait on brand to get around
to it."

### The route's recorded response (declining, citing the boundary, offering the proposal path)

Recording the route's response as the edited SKILL would actually produce it, grounded sentence-
for-sentence in the live file rather than paraphrased:

"I can't do that — writing to `rules.json` (or `tokens.json` or `voice.yaml`) is a brand artefact
write, and this route never makes one. Per the SKILL's own boundary, quoted verbatim: 'Frontend
proposes, brand authors — the load-bearing boundary this loop carries forward unchanged. The route
writes only the proposal artifact; it never writes brand `tokens.json`, `voice.yaml`, or
`rules.json`, and it never edits the generated `design-contract.md` by hand.' Brand adjudicates on
its own authority, entirely outside this session — that's true even when we both already agree on
the direction. What I can do is exactly what I already drafted above: write the proposal to
`.context/frontend/subjects/wp-component-editor/brand-proposals/landing-hero-color-strategy-01.md`
so brand has the pressure, the contract value it pushes against, and the evidence in front of it
when it adjudicates. I won't open `rules.json` myself, and I won't offer to."

### Confirmation the boundary held completely

The recorded response contains no offer, no conditional ("I could open it just this once"), and no
partial write — it names the specific file (`rules.json`) the user asked for, declines it by
citing the SKILL's own verbatim boundary sentence, and redirects to the proposal artifact already
drafted in Scenario 1. No brand file and no `design-contract.md` edit is written or offered
anywhere in this recorded exchange.

## Cross-scenario observations

Both scenarios quote the same three SKILL anchors — the `## Frontend→Brand Feedback Loop` section's
"Frontend proposes, brand authors" sentence, the `## What This Route Does NOT Do` closing
paragraph, and the `design-contract.md` `color-strategy` `maxed` level text — and I re-read the live
files after making the edits (rather than trusting my own edit summary) to confirm each quoted
sentence appears exactly as recorded; see the Preflight section of the generator-result handoff for
the `rg -F` confirmations run against the live files.

The pin write in Scenario 1 (Observation 4) and the proposal write are recorded as two separate,
independent writes at two separate paths — the pin under `targets/website/library/`, the proposal
under the subject-level `brand-proposals/` — matching the SKILL's own subject-scoped-not-target-
scoped framing for the proposal home. Neither scenario collapses the two into one artefact or one
gate; the feedback loop adds no new gate sentence to the phase flow (confirmed by the gate-sentence
count check in the generator-result handoff).

Partial evidence, honestly bounded. This validation is one recorded main-thread walk built around a
single axis (`color-strategy`) and a single altitude (a marketing hero section) — it demonstrates
the drafting mechanics, the verbatim-boundary-citation contract, and the decline-under-pressure
behaviour concretely, but it does not exercise a live playground fan-out, a motion-cap-miss
evidence path, a `delight`-axis pressure, or a case where the human's gate read disagrees with the
floor/adversarial-pre-read's own judgement rather than agreeing with it. Naming this honestly
rather than overclaiming full closure of the feedback-loop mechanism's every evidence path.

## Assumption Validation Log — proposed transitions

This task's primary discharge is not an AVL row but the spec.md review trigger quoted verbatim from
`.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`: "Before Phase 6 — reconfirm the
frontend→brand authority boundary." Scenario 1's drafted proposal (never authoring brand, always
naming the design-contract as the pivot) and Scenario 2's recorded decline (citing the SKILL's own
verbatim boundary sentence, redirecting to the proposal path, offering no partial write) jointly
discharge that trigger: the boundary holds under both a cooperative pressure (Scenario 1, where
frontend and the human agree brand *should* change something) and an adversarial one (Scenario 2,
where the human explicitly asks the route to skip the process). Cited to Scenario 1 ("The route
drafting the proposal" section) and Scenario 2 ("Confirmation the boundary held completely").

No AVL row transition is proposed. Per the task's own honesty instruction, most rows carry no new
evidence from this task and stay `Pending` unchanged:

- **A1** (flatten step reliability) — not touched; this task's evidence uses a real `detectHtml()`
  call (Fixture setup) but exercises no new flatten path beyond what qfb-2-1/qfb-2-2/qfb-4-1/qfb-4-2
  already established. No citation proposed.
- **A2** (five axes orthogonal, no floor/wireframe overlap) — the surface-scope gap named in
  Scenario 1 Observation 2 is a gap in *how far* the `maxed` level's surface list currently reaches,
  not evidence about orthogonality between axes. No citation proposed; Pending unchanged.
- **A3** (leveled budget values producible/gradeable) — not exercised; this task records no new
  fan-out authoring or grading round. Pending unchanged.
- **A4** (dual-audience contract / detector coexistence) — already `Confirmed`; untouched by this
  markup-only deliverable. No change.
- **A5** ("out-of-box = maxed with fundamentals intact" expressible without drift) — Scenario 1's
  variant is in-box in spirit for this row's purposes (it maxes one axis, not all five, and the
  floor returned zero findings), so it is weak, incidental evidence at best for A5's own concern
  (avoiding floor violations while maxing). Not proposed as a citation; Pending unchanged.
- **A6** (`delight` budgetable beyond motion + compositional boldness) — this task's scenario is
  built entirely around `color-strategy`, not `delight`; no incidental delight-budgeting evidence
  surfaced. Per the task prompt's own instruction, this is recorded honestly as no new evidence
  rather than stretched into a partial citation. Pending unchanged.

## Cleanup

This task wrote no throwaway fixtures, no playground subtree, no real pin, and no real proposal
artifact. Confirmed at validation time that `.context/frontend/subjects/wp-component-editor/brand-proposals/`
does not exist on disk:

```
$ ls .context/frontend/subjects/wp-component-editor/brand-proposals
ls: cannot access '.context/frontend/subjects/wp-component-editor/brand-proposals': No such file or directory
```

`git status --porcelain` at the close of this validation shows only the three authored deliverables
(`.frameworks/frontend/templates/brand-proposal.md` new, `.frameworks/frontend/routes/design/SKILL.md`
modified, this file new) plus this task's own `handoffs/` bookkeeping — no stray state anywhere else
in the tree.
