## What was implemented

Authored the six category guidance files at `.frameworks/marketing/templates/categories/` — the SOSTAC × RACE spine's category-level substrate that Phase 2–3 framework definitions and the Phase 3 (mf-1-3) init route will sit inside / recursive-copy. Each file mirrors the brand donor shape (`.frameworks/brand/templates/categories/verbal.md`, `system.md`): an H1 title, `## Character`, and `## Default ordering`, both as flowing prose paragraphs rather than bullet lists, closing `## Default ordering` with the donor's exact caveat sentence ("This is a default, not a prescription — the user's preference overrides it.").

Within that shape, every file opens with the required "place in the spine" context: its SOSTAC stage mapping, its position in the six-category order (by ordinal and by name of neighbours), and what it hands to the next category (or, for Measurement, what it hands back to Category 1 via the next cycle). The three Tactics files (`channel-plans.md`, `content-system.md`, `campaigns.md`) each state their own boundary rule and name both siblings' boundary rules verbatim, so a reader of any one Tactics file gets the full three-way picture without cross-reading. Terminology discipline is applied as specified: "conversion hub" (website's role) is defined once, in `strategy.md`; "content cluster" (repurposing pattern) is defined once, in `content-system.md`; each file explicitly disclaims the other term belonging elsewhere. Framework counts (5/4/1/4/1/2) are named per-file and match the registry shape; `channel-plans.md` and `campaigns.md` each note their single framework is repeatable and instance-parameterised (using the spec-named singular framework ids `channel-plan` / `campaign-plan`, distinct from the plural category ids `channel-plans` / `campaigns`).

No framework ids beyond the spec's own named anchors were invented. I deliberately avoided even the workshop-letter anchors the spec names (1b landscape scan, 1d capacity envelope, 1e KPI workshop, 6a reporting) as literal ids — I described their content and role in prose ("the competitor and landscape scan," "the KPI workshop," "Measurement's second framework") without citing a workshop number, since Phase 2/3 owns the actual definitions and any number I chose to reproduce risked drifting from whatever numbering those phases land on. The two framework ids that ARE spec-fixed at the Data Models level — `channel-plan` and `campaign-plan` (singular, `repeatable: true` framework ids, explicitly named in the spec's Architecture Overview: "Two of the 17 frameworks (channel-plan, campaign-plan) are repeatable: true") — are used, since they are canonical spec vocabulary, not invention.

## Action-stage-homeless note placement

Placed in two files, deliberately: **`situation-objectives.md`** (Character section, third paragraph) as the primary placement — it is the first file in the spine and the natural place to explain that SOSTAC's Action stage never gets a category of its own, right where the six-category order is first laid out. **`measurement.md`** (Character section, third paragraph) as a secondary, complementary placement — Measurement is where the cadence config (`cycle.yaml`'s `cadences` block) that actually carries the Action-stage's rolling-90-day-focus responsibility lives operationally, so the note recurs there tied to the concrete mechanism (grace days, overdue detection at review time) rather than restated abstractly. Both placements use the same two mechanisms named in the spec — quarterly themes and monthly calendar entries — so there is no drift between the two mentions.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/situation-objectives.md` — new; Category 1, SOSTAC S+O, 5 frameworks; capacity envelope + `kpis.yaml` origin; live-web-research anchor (landscape scan); cycle-one input-based objectives default; Action-note primary placement.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/strategy.md` — new; Category 2, SOSTAC S(trategy), 4 frameworks; "conversion hub" defined here; 4-stage RACE vocabulary (reach/act/convert/engage) fixed here for all downstream use.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/channel-plans.md` — new; Category 3, Tactics split 1/3, 1 repeatable framework (`channel-plan`); own boundary + both siblings' boundaries stated; per-instance RACE tagging.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/content-system.md` — new; Category 4, Tactics split 2/3, 4 frameworks; "content cluster" defined here; own boundary + both siblings' boundaries stated.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/campaigns.md` — new; Category 5, Tactics split 3/3, 1 repeatable framework (`campaign-plan`); own boundary + both siblings' boundaries stated; per-instance RACE tagging (added in a follow-up edit for symmetry with `channel-plans.md`, see Deviations).

- `/data/projects/wp-component-editor/.frameworks/marketing/templates/categories/measurement.md` — new; Category 6, SOSTAC Control, 2 frameworks; closes the cycle back to Category 1 rather than handing to a seventh category; references `kpis.yaml` without redefining; Action-note secondary placement.

## Self-check output

`ls .frameworks/marketing/templates/categories/`:
```
campaigns.md
channel-plans.md
content-system.md
measurement.md
situation-objectives.md
strategy.md
```
Exactly the six required names, byte-identical to the registry's canonical ids from the spec's Data Models paragraph.

Terminology greps:
- `rg -F "conversion hub" .frameworks/marketing/templates/categories/` — 2 hits in `strategy.md` (definition + one reuse in "Default ordering"), 1 hit in `content-system.md` (disclaiming cross-reference, "belongs to Strategy... never here").
- `rg -F "content cluster" .frameworks/marketing/templates/categories/` — 1 hit in `content-system.md` (definition), 1 hit in `strategy.md` (disclaiming cross-reference, "has its own name... belongs to Content System... not here").
- `rg -F "content hub" .frameworks/marketing/templates/categories/` — zero hits (anti-pattern absent).
- `rg -F "channel hub" .frameworks/marketing/templates/categories/` — zero hits (anti-pattern absent).
- Manual review of every remaining `cluster` occurrence (5 total, all in `content-system.md` plus the cross-reference in `channel-plans.md`/`campaigns.md`'s "cluster/repurposing engine" boundary-rule phrase) confirms none names the website's role.

Drift/parity greps:
- `rg -n "channel-plan[^s]|content-systems|campaigns-plan"` — 2 hits, both the intentional singular framework-id usage (`channel-plan instance`, `campaign-plan instance`) discussed above; no misspelling.
- Per-id `rg -F` self-check: `channel-plans`, `content-system`, `campaigns` each appear correctly spelled across the three Tactics files (mutual boundary references); `situation-objectives` and `strategy` do not appear as literal hyphenated slugs in any file's prose — both categories are referenced by title ("Situation & Objectives", "Strategy") and category number instead, since neither participates in the Tactics mutual-boundary cross-reference system that requires literal slug citation. This is not drift; it is the expected absence given the content requirement's scope (only the three Tactics files must name each other by id).

Portability grep: `rg -i "sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|docker|wordpress" .frameworks/marketing/templates/categories/` — zero hits, clean.

Registry-count grep: `rg -n "five frameworks|four frameworks|exactly one framework|two frameworks"` — one hit per file, matching the 5/4/1/4/1/2 shape exactly (situation-objectives: five; strategy: four; channel-plans: exactly one; content-system: four; campaigns: exactly one; measurement: two).

Length check: donor files (`verbal.md`, `system.md`) run 297 and 304 words. The six new files run 329–412 words (average 364), roughly 15–36% over donor length — within the evaluator's ±50% guide, the overage attributable to the required spine-placement and boundary-rule content the donors never needed to carry.

## Deviations

One minor in-scope addition beyond the initial draft: `campaigns.md` originally lacked a sentence mirroring `channel-plans.md`'s explicit per-instance RACE-tagging callout (channel-plans names "primary and secondary stages... reach, act, convert, engage" for its instances; campaigns only implied stage-targeting via the workshop-questions list). Added one sentence to `campaigns.md`'s Character section for symmetry, using the spec-named singular id `campaign-plan` to name the instance, matching `channel-plans.md`'s `channel-plan instance` phrasing. This is content-neutral (asserts nothing the spec doesn't already establish — RACE tags are 4-stage and channels/campaigns both tag against them) and closes a legibility gap between the two repeatable-framework Tactics files rather than changing scope.

Otherwise none — the six files, their shape, their content, and the terminology/boundary/portability disciplines all followed the task prompt as written.

## Lessons applied

**`three-layered-portability-discipline`** (id verbatim, weight 3) — applied as prescribed. Layer 1 (prompt directive with concrete examples): the task prompt's Portability Directive section named the exact forbidden strings (`sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, project tooling references) and I held to zero occurrences by construction — the content is entirely about the marketing spine's abstract structure (SOSTAC stages, category boundaries, RACE tags, KPI schema references), which never needed a subject example or a tooling reference to begin with, so there was no temptation to reach for a project-specific illustration. Layer 2 (canonical placeholder content via static context): the brand donor files (`verbal.md`, `system.md`) were the shape/register source per the prompt's instruction, and I did not consult this project's live `.context/` state for content — every fact drafted traces to the spec's Architecture Overview / Data Models sections, not to any authoring-project runtime artefact. Layer 3 (evaluator confirmatory grep): I ran the equivalent grep myself as part of self-check (`rg -i "sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|docker|wordpress"` against the six files) and confirmed zero hits, so the evaluator's Phase Po replay should be a clean re-run of the same command with the same result.

No other lessons were prescribed for this task.
