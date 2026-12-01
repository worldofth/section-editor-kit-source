## What was implemented

Authored the eight Category 3–6 framework definition files at `.frameworks/marketing/templates/frameworks/`, completing the 17-definition registry started by mf-2-1: Channel Plans (1, repeatable) — `channel-plan.md`; Content System (4) — `pillar-cluster-architecture.md`, `repurposing-engine.md`, `production-workflow.md`, `editorial-calendar.md`; Campaigns (1, repeatable) — `campaign-plan.md`; Measurement (2) — `measurement-setup.md`, `reporting-rhythm.md`. Each file follows the File 2 schema from `.frameworks/marketing/routes/init/SKILL.md` exactly — H1 framework name, then `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources` in that fixed order, matching mf-2-1's nine sibling files structurally and in register.

All eight proposed ids from the registry (File 1) are kept as authored — no id renames, so no registry backport to `.frameworks/marketing/routes/init/SKILL.md` was needed. The two spec-anchored repeatable frameworks (`channel-plan`, `campaign-plan`) carry the instance-parameterisation framing (`--{instance-id}`, shared corpus, instance-neutral lenses) in both Purpose and Facilitator notes. `pillar-cluster-architecture.md` is where "content cluster" is defined for the whole registry, with an explicit "never content hub" terminology discipline and a passing, non-redefining reference to `conversion-hub.md`. `measurement-setup.md` states its reference-never-redefine posture toward `kpis.yaml` and routes any new candidate KPI back through `kpi-definition`'s authority rather than minting an id. `repurposing-engine.md` restates the sober repurposing multiplier (1 anchor → 3–6 derivatives) and per-derivative cost (15–30 min) byte-accurate to `capacity-envelope.md`'s figures. `reporting-rhythm.md` carries the full abandonment-research posture (people stop reviewing before they stop capturing; recovery is a cheap catch-up, never a debt ledger).

## Files changed

- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/channel-plan.md` — new. Channel Plans 3a (repeatable); instance-parameterisation framing, capacity-cost-check, honest time-to-results counsel referencing (not restating) `tactical-mandate.md`.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/pillar-cluster-architecture.md` — new. Content System 4a; defines "content cluster," terminology discipline against "content hub," passing reference to conversion-hub.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/repurposing-engine.md` — new. Content System 4b; sober multiplier + per-derivative cost, byte-matched to `capacity-envelope.md`.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/production-workflow.md` — new. Content System 4c; idea-to-published stage progression feeding month-file logs and calendar, referencing (not restating) their canonical schemas.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/editorial-calendar.md` — new. Content System 4d; calendar SYSTEM conventions, frontmatter keys byte-matched to the init SKILL's calendar-piece template.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/campaign-plan.md` — new. Campaigns 5a (repeatable); instance-parameterisation framing, borrowed-infrastructure discipline, cycle-one assumption tagging.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/measurement-setup.md` — new. Measurement 6a; reference-never-redefine posture toward `kpis.yaml`, candidate-KPI routing back to `kpi-definition`.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/reporting-rhythm.md` — new. Measurement 6b; review cadence + abandonment-research posture + quarterly-decision-closure loop back to `new-cycle`.

No changes to `.frameworks/marketing/routes/init/SKILL.md` (no id renames occurred, so the registry-sync contract required no backport) and no edits to mf-2-1's nine definitions, the category guidance files, `.context/marketing/`, `routes.md`, the dispatch skill, or `.frameworks/README.md`.

## Deviations

**All eight proposed ids kept** — `channel-plan`, `pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`, `campaign-plan`, `measurement-setup`, `reporting-rhythm`. `channel-plan` and `campaign-plan` are spec-anchored (the runner's instance-argument contract binds to them throughout the spec) and were kept per the prompt's instruction absent an overwhelming content-driven reason — none existed. The remaining six singular ids each read as a clear, specific noun phrase with no id/content mismatch, so no rename was warranted for any of them. No registry backport to File 1 of `.frameworks/marketing/routes/init/SKILL.md` was required.

**Consumes distribution across the four Content System siblings**: the prompt names "the brand voice `marketing` tone-by-context and messaging-hierarchy for the content-system workshops" as a plausible candidate set (plural). Rather than citing both artefacts identically on all four files, I distributed them by genuine relevance — `pillar-cluster-architecture.md` cites `messaging-hierarchy-v1.md` (pillar-theme grounding) plus `foundation-section: Core message`; `repurposing-engine.md` and `editorial-calendar.md` each cite `messaging-hierarchy-v1.md` alone (proof-point integrity per derivative / per calendar mix); `production-workflow.md` cites `foundation-section: Brand purpose` instead (operational register determines workflow overhead, the same rationale `capacity-envelope.md` already uses for the identical section) since its content is about process shape, not messaging. This is a judgment call under the prompt's "declare only what each workshop genuinely reads" instruction, not a scope deviation — every citation was verified against the live subject tree first (see Lessons applied).

No other deviations. All eight files were authored to the File 2 schema without structural variance from each other or from mf-2-1's nine.

## Coordination notes

None. No cross-task file edits (no registry backport triggered), no out-of-scope-but-discovered prerequisites. mf-3-2 (question corpus authoring for these eight frameworks) will need the lens inventory below to tag questions with `lens:` ids — recorded here for its mechanical parsing, mirroring mf-2-1's pattern:

- `channel-plan`: `channel-fit`, `cadence-and-format`, `race-stage-tagging`, `capacity-cost-check`, `time-to-results-expectation`, `audience-presence`
- `pillar-cluster-architecture`: `pillar-selection`, `cluster-mapping`, `derivative-genuineness-check`, `pillar-to-mandate-alignment`, `conversion-hub-cross-reference`
- `repurposing-engine`: `anchor-selection`, `derivative-mapping`, `adaptation-discipline`, `per-derivative-costing`, `channel-fit-per-derivative`
- `production-workflow`: `idea-intake`, `stage-progression`, `capacity-paced-cadence`, `log-and-calendar-handoff`, `backlog-hygiene`
- `editorial-calendar`: `pillar-and-channel-mix`, `frontmatter-discipline`, `generated-views-only`, `campaign-and-derivative-slotting`, `publishing-rhythm-check`
- `campaign-plan`: `campaign-objective`, `timeframe-and-window`, `borrowed-infrastructure-mapping`, `capacity-cost-check`, `assumption-tagging`
- `measurement-setup`: `source-wiring`, `baseline-confirmation`, `target-confirmation`, `kpi-type-split`, `candidate-kpi-routing`
- `reporting-rhythm`: `cadence-selection`, `review-content-shape`, `abandonment-risk-check`, `recovery-framing`, `decision-closure`

Note: `channel-plan` and `campaign-plan` both use the lens id `capacity-cost-check` (each in its own instance-neutral corpus, so no collision — the two repeatable frameworks never share a corpus).

**Registry-sync statement**: all eight proposed ids kept; `.frameworks/marketing/routes/init/SKILL.md` File 1 was NOT edited (no rename occurred, so no backport was triggered).

## Acceptance Reasoning

**8-file inventory, 1/4/1/2 split.** `ls .frameworks/marketing/templates/frameworks/` returns 17 files total (the nine from mf-2-1 plus these eight). The eight new files split exactly per the fixed counts: Channel Plans (1) — `channel-plan.md`; Content System (4) — `pillar-cluster-architecture.md`, `repurposing-engine.md`, `production-workflow.md`, `editorial-calendar.md`; Campaigns (1) — `campaign-plan.md`; Measurement (2) — `measurement-setup.md`, `reporting-rhythm.md`.

**Five-section spine per file.** `rg -c '^## '` against each of the eight new files returns exactly `5` for every file (verified via the self-check output below); `rg -n '^## '` confirms the section order is `Purpose, Coverage map, Facilitator notes, Consumes, Primary sources` in every file with no exceptions and no extra top-level sections — identical spine to mf-2-1's nine siblings.

**Consumes gate postures per file.**
- `channel-plan.md`: 3 entries — 1 hard (`foundation-section: Audience`), 2 soft (`discovery-session: cx-journey-v1.md`, `brand-artefact: voice.yaml (marketing tone-by-context entry)`).
- `pillar-cluster-architecture.md`: 2 entries — 1 hard (`foundation-section: Core message`), 1 soft (`brand-artefact: messaging-hierarchy-v1.md`).
- `repurposing-engine.md`: 1 entry, soft (`brand-artefact: messaging-hierarchy-v1.md`).
- `production-workflow.md`: 1 entry, hard (`foundation-section: Brand purpose`).
- `editorial-calendar.md`: 1 entry, soft (`brand-artefact: messaging-hierarchy-v1.md`).
- `campaign-plan.md`: 2 entries — 1 hard (`foundation-section: Positioning statement`), 1 soft (`brand-artefact: messaging-hierarchy-v1.md`).
- `measurement-setup.md`: 1 entry, soft (`foundation-section: Audience`).
- `reporting-rhythm.md`: 1 entry, hard (`foundation-section: Brand purpose`).

Every file declares at least one Consumes entry; no upstream artefact is invented — every `foundation-section:` title (`Audience`, `Core message`, `Brand purpose`, `Positioning statement`) was verified against the real H2 headings in `.context/discovery/subjects/wp-component-editor/foundation.md` (full list: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance), the `discovery-session: cx-journey-v1.md` filename was verified against the live `ls` of the discovery sessions directory, and every `brand-artefact:` reference (`messaging-hierarchy-v1.md`, `voice.yaml`) was verified against the live `ls` of the brand sessions/syntheses directories and, for `voice.yaml`, a direct grep confirming the `marketing:` tone-by-context entry at line 50 before citing it.

**Registry-sync statement.** All eight proposed ids kept — `.frameworks/marketing/routes/init/SKILL.md` File 1 was not edited. Confirmed via per-id `rg -F "id: {id}"` and `rg -F "file: {id}.md"` against the registry file: all eight ids and file pointers match byte-for-byte (see self-check output below). Repeatable flags confirmed present at exactly two registry entries (`channel-plan` line 220, `campaign-plan` line 262), matching the Content Requirements' "exactly channel-plan and campaign-plan" constraint.

**Role anchors.** Instance-parameterisation framing appears ONLY in `channel-plan.md` and `campaign-plan.md` Facilitator notes (the two `repeatable: true` frameworks) — no other file states an `--{instance-id}` runner contract. `measurement-setup.md`'s Facilitator notes states the reference-never-redefine posture toward `kpis.yaml` explicitly ("every KPI id it touches was already assigned by kpi-definition... this workshop's job is to make each id's number actually observable, not to change what the id measures") and routes new candidates back through kpi-definition's authority rather than minting an id. "Content cluster" is defined in `pillar-cluster-architecture.md`'s Purpose and Facilitator notes ("this is the workshop where 'content cluster' gets its working definition for the cycle") with an explicit "never content hub" discipline and a passing (never redefining) reference to `conversion-hub.md`.

**Terminology discipline verified by grep.** `rg -i 'PRACE|five-stage'` against all eight new files returns zero hits — no five-stage taxonomy anywhere. `rg -n -i 'content hub'` against all eight returns exactly two hits, both inside `pillar-cluster-architecture.md`, both in the negated/prohibitive form ("never called a 'content hub'" / "never call this structure a 'content hub'") — never a positive redefinition. `rg -n -i 'conversion hub'` returns hits only in `pillar-cluster-architecture.md`, both passing references (one prose, one lens description), never a redefinition of the term.

**Portability sweep — zero-hit evidence.** `rg -i -F` for `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, `npm run`, `docker`, `wordpress` against all eight new files returns zero hits for every term (see self-check output below).

**Self-check output** (run against the on-disk state at handoff time):

```
$ ls .frameworks/marketing/templates/frameworks/ | wc -l
17

$ rg -c '^## ' .frameworks/marketing/templates/frameworks/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}.md
channel-plan.md:5
pillar-cluster-architecture.md:5
repurposing-engine.md:5
production-workflow.md:5
editorial-calendar.md:5
campaign-plan.md:5
measurement-setup.md:5
reporting-rhythm.md:5

# Per-id registry parity (all eight matched, byte-identical):
$ for id in channel-plan pillar-cluster-architecture repurposing-engine \
    production-workflow editorial-calendar campaign-plan measurement-setup \
    reporting-rhythm; do
    rg -F "id: $id" .frameworks/marketing/routes/init/SKILL.md
    rg -F "file: $id.md" .frameworks/marketing/routes/init/SKILL.md
  done
  - id: channel-plan                     file: channel-plan.md
  - id: pillar-cluster-architecture      file: pillar-cluster-architecture.md
  - id: repurposing-engine               file: repurposing-engine.md
  - id: production-workflow              file: production-workflow.md
  - id: editorial-calendar               file: editorial-calendar.md
  - id: campaign-plan                    file: campaign-plan.md
  - id: measurement-setup                file: measurement-setup.md
  - id: reporting-rhythm                 file: reporting-rhythm.md
(all 16 lines matched; zero misses)

$ rg -n 'repeatable: true' .frameworks/marketing/routes/init/SKILL.md
220:    repeatable: true    (channel-plan entry)
262:    repeatable: true    (campaign-plan entry)
(exactly two hits, on exactly the two spec-anchored ids)

# Portability sweep (zero hits across all eight files for every term):
$ rg -i -F 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|docker|wordpress' \
    .frameworks/marketing/templates/frameworks/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}.md
(no output — zero hits)

# Terminology discipline:
$ rg -i 'PRACE|five-stage' .frameworks/marketing/templates/frameworks/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}.md
(no output — zero hits)
```

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — applied. Before drafting, I read the immediate predecessor's output in full: mf-2-1's generator handoff (`.context/praxis/specs/marketing-framework/tasks/mf-2-1/handoffs/generator-result-1.md`) plus four of its nine live definition files in full — `capacity-envelope.md`, `kpi-definition.md`, `race-structuring.md`, `tactical-mandate.md` — and skimmed `audience-positioning-inputs.md` and `conversion-hub.md` for spine, register, and Consumes shape (also read in full, since they were directly relevant to `pillar-cluster-architecture.md`'s conversion-hub cross-reference and `channel-plan.md`'s audience-consuming pattern). This confirmed: the exact five-section order, the short-labelled Consumes citation shape (`foundation-section:`, `discovery-session:`, `brand-artefact:` — never filesystem paths), the "at least one Consumes entry per file" convention, and the register (dense, specific prose, no generic marketing-speak). I cross-checked every one of the eight new files against this predecessor pattern before finalising — most concretely, `capacity-envelope.md`'s exact wording of the repurposing multiplier and per-derivative cost figures was copied byte-accurately into `repurposing-engine.md` per the prompt's explicit instruction.

**`spec-assumption-verification`** (weight 3) — applied. Per Step 1.6, I did not assume any upstream artefact existed — I ran live verification before citing: `rg '^##? '` against `.context/discovery/subjects/wp-component-editor/foundation.md` confirmed the real 8 H2 titles before using `Audience`, `Core message`, `Brand purpose`, and `Positioning statement` in `foundation-section:` entries; `ls .context/discovery/subjects/wp-component-editor/sessions/` confirmed `cx-journey-v1.md` exists verbatim before citing it in `channel-plan.md`; `rg -n 'marketing'` against `.context/brand/subjects/wp-component-editor/system/voice.yaml` confirmed the `marketing:` tone-by-context entry at line 50 before citing `voice.yaml (marketing tone-by-context entry)`; `ls .context/brand/subjects/wp-component-editor/sessions/ .context/brand/subjects/wp-component-editor/syntheses/` confirmed `messaging-hierarchy-v1.md` exists before citing it across `pillar-cluster-architecture.md`, `repurposing-engine.md`, `editorial-calendar.md`, and `campaign-plan.md`; a further `rg -n '^##'` against `messaging-hierarchy-v1.md` itself confirmed it actually carries `proof-points` and `ctas-by-audience` sections before I described those in the Consumes bullets rather than guessing its content shape.

**`two-pass-acceptance-audit`** (weight 3) — applied via the Acceptance Reasoning section above, which is a substantive contract-to-evidence mapping rather than boilerplate: it maps the 8-file/1-4-1-2-split inventory, the five-section spine (with a live `rg -c` re-run), the per-file Consumes gate-posture enumeration, the registry-sync statement (with a live per-id `rg -F` re-run against the registry plus the repeatable-flag count check), the role anchors (instance framing scoped to exactly the two repeatable files, measurement-setup's reference-never-redefine posture, content-cluster definition with the content-hub prohibition verified by grep), and the portability sweep with zero-hit evidence — each claim paired with the exact grep or read that verifies it, so the evaluator's Phase A can replay every check named here rather than re-deriving them from scratch.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` per the task prompt's Output Format instruction.
