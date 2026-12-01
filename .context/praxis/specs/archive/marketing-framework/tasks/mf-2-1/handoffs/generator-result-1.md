## What was implemented

Authored the nine Category 1–2 framework definition files at `.frameworks/marketing/templates/frameworks/`: the five Situation & Objectives definitions (`audience-positioning-inputs.md`, `market-landscape-scan.md`, `objective-setting.md`, `capacity-envelope.md`, `kpi-definition.md`) and the four Strategy definitions (`positioning.md`, `conversion-hub.md`, `race-structuring.md`, `tactical-mandate.md`). Each file follows the File 2 schema from `.frameworks/marketing/routes/init/SKILL.md` exactly — H1 framework name, then `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources` in that fixed order, with zero extra top-level sections.

All nine proposed ids from the registry (`.frameworks/marketing/routes/init/SKILL.md` File 1) are kept as authored — no id renames, so **no registry backport was needed**. The three spec-anchored role anchors (`market-landscape-scan` = workshop 1b, live-web-research; `capacity-envelope` = workshop 1d, writes `cycle.yaml`'s `capacity` block; `kpi-definition` = workshop 1e, writes `kpis.yaml`) are realised with their full required content per the task prompt's Content Requirements.

Purpose sections cohere with the two category guidance files (`situation-objectives.md`, `strategy.md`) they sit inside — audience-positioning-inputs and market-landscape-scan explicitly divide the "who/how-positioned" versus "market/competitive" halves of the situation analysis exactly as `situation-objectives.md`'s Character section frames it; positioning/conversion-hub/race-structuring/tactical-mandate follow `strategy.md`'s stated default ordering (positioning → conversion-hub's role → RACE-structuring → tactical-mandate synthesis) in their own cross-references to each other. `conversion-hub.md`'s Purpose explicitly carries the registry's workshop framing forward ("the session works through the website's role... and the conversion actions each audience segment should complete there") and its Facilitator notes explicitly disclaim the definitional framing ("the subject does not need the term defined") per the Phase 1 review finding cited in the task prompt.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/audience-positioning-inputs.md` — new. Situation & Objectives 1a; the consumption-heavy workshop (10 Consumes entries spanning all three citation namespaces).
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/market-landscape-scan.md` — new. Situation & Objectives 1b; live-web-research-required workshop.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/objective-setting.md` — new. Situation & Objectives 1c; input-based cycle-one default + assumption tags.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/capacity-envelope.md` — new. Situation & Objectives 1d; full capacity-adversary posture per Content Requirements.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/kpi-definition.md` — new. Situation & Objectives 1e; writes `kpis.yaml`.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/positioning.md` — new. Strategy 2a.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/conversion-hub.md` — new. Strategy 2b; workshop-framing Purpose, non-definitional Facilitator notes.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/race-structuring.md` — new. Strategy 2c; fixes 4-stage RACE vocabulary, explicit Plan-stage-dissolution lens.
- `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/tactical-mandate.md` — new. Strategy 2d; carries the referral-first counsel in full.

No changes to `.frameworks/marketing/routes/init/SKILL.md` (no id renames occurred, so the registry-sync contract required no backport) and no edits to any other sibling deliverable.

## Deviations

**All nine proposed ids kept** — `audience-positioning-inputs`, `market-landscape-scan`, `objective-setting`, `capacity-envelope`, `kpi-definition`, `positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate`. I considered renaming none of them: each id reads as a clear, specific noun phrase for its content, the three spec-anchored ids (`market-landscape-scan`, `capacity-envelope`, `kpi-definition`) were preserved per the prompt's instruction to keep them absent a strong content-driven reason, and the remaining six had no id/content mismatch that would justify a rename. No registry backport to File 1 of `.frameworks/marketing/routes/init/SKILL.md` was required as a result.

**Consumes citation shape**: the task prompt's Step 1.6 preamble mentions paths "with `{subject-id}` in the path" as the verification target, but the File 2 schema itself (and the mf-1-3 predecessor's `session.md` provenance-citations example) specify the Consumes/citation shape as the short labelled form — `foundation-section: {H2 title}`, `discovery-session: {filename}`, `brand-artefact: {bundle file or brand session filename}` — not a full filesystem path. I followed the File 2 schema's literal shape (short labels), which is also what the donor (`voice-system.md`'s Consumes-equivalent, and every File-2-shaped artefact in this codebase) uses; the `{subject-id}`-bearing path form is what I used internally during Step 1.6 verification against the live subject tree, not what appears in the authored Consumes bullets. This is a shape decision, not a scope deviation — no upstream artefact was invented, and every citation was checked against the live subject tree first.

**Referral-first placement**: placed in `tactical-mandate.md`'s Facilitator notes rather than `objective-setting.md`. Rationale: referral/partnership systematisation is fundamentally a tactical-priority decision (what the mandate tells the three Tactics categories to prioritise), which is tactical-mandate's exact job — synthesising positioning + RACE priorities into an operating brief with named priorities and non-goals. objective-setting's job is methodological (input-vs-outcome framing, assumption tagging), a different axis than "which channel/relationship gets first-priority investment." Recorded as the named single-line key inside the file itself and restated below for mf-2-2's mechanical parsing.

No other deviations. All nine files were authored to the File 2 schema without structural variance from each other.

## Coordination notes

**Downstream dependency for mf-2-2** (question corpus authoring): mf-2-2 must tag every question with a `lens:` id drawn from the coverage maps authored here. The full lens inventory, framework by framework:

- `audience-positioning-inputs`: `audience-tiers`, `positioning-anchor`, `message-carryover`, `voice-fit-check`, `unresolved-tensions`
- `market-landscape-scan`: `competitor-landscape`, `market-conditions`, `channel-viability`, `opportunity-gaps`, `pricing-and-framing-signals`
- `objective-setting`: `current-baseline`, `input-vs-outcome-framing`, `assumption-surfacing`, `objective-to-race-mapping`, `capacity-sanity-check`
- `capacity-envelope`: `time-inventory`, `activity-costing`, `sustainable-floor`, `budget-ceiling`, `envelope-arithmetic-pushback`
- `kpi-definition`: `objective-to-kpi-mapping`, `race-stage-tagging`, `kpi-type-classification`, `baseline-and-target`, `source-of-truth`
- `positioning`: `differentiation-check`, `audience-fit`, `category-framing`, `emphasis-selection`, `consistency-guard`
- `conversion-hub`: `destination-mapping`, `segment-to-action`, `reach-act-to-hub-flow`, `convert-engage-mechanics`, `friction-audit`
- `race-structuring`: `stage-vocabulary-fix`, `primary-secondary-tagging`, `plan-stage-dissolution`, `stage-balance-check`
- `tactical-mandate`: `mandate-synthesis`, `channel-content-campaign-steer`, `referral-partnership-priority`, `capacity-alignment-check`, `non-goals`

**Referral-first placement** (single-line key for mf-2-2's mechanical parsing):

`Referral-first placement: tactical-mandate.md — Facilitator notes`

**Registry-sync statement**: all nine proposed ids kept; `.frameworks/marketing/routes/init/SKILL.md` File 1 was NOT edited (no rename occurred, so no backport was triggered).

No cross-task file edits, no out-of-scope-but-discovered prerequisites.

## Acceptance Reasoning

**9-file inventory, 5/4 split.** `ls .frameworks/marketing/templates/frameworks/` returns exactly nine files: `audience-positioning-inputs.md`, `capacity-envelope.md`, `conversion-hub.md`, `kpi-definition.md`, `market-landscape-scan.md`, `objective-setting.md`, `positioning.md`, `race-structuring.md`, `tactical-mandate.md`. Five carry Situation & Objectives content (`audience-positioning-inputs`, `market-landscape-scan`, `objective-setting`, `capacity-envelope`, `kpi-definition`); four carry Strategy content (`positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate`) — matching the registry's 5/4 counts for these two categories exactly.

**Five-section spine per file.** `rg -c '^## '` against each of the nine files returns exactly `5` for every file (verified via batch `rg -c` run below); `rg -n '^## '` confirms the section order is `Purpose, Coverage map, Facilitator notes, Consumes, Primary sources` in every file with no exceptions and no extra top-level sections. H1 headings are present and framework-specific (`# Audience & Positioning Inputs`, `# Market & Landscape Scan`, `# Objective Setting`, `# Capacity Envelope`, `# KPI Definition`, `# Positioning`, `# Conversion Hub`, `# RACE Structuring`, `# Tactical Mandate`).

**Consumes gate postures per file.**
- `audience-positioning-inputs.md`: 10 entries — 5 hard (`foundation-section: Audience`, `Positioning statement`, `Core message`; `discovery-session: ideal-client-v1.md`, `jobs-to-be-done-v1.md`), 5 soft (`discovery-session: empathy-map-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md`; `brand-artefact: voice.yaml`, `messaging-hierarchy-v1.md`) — the consumption-heavy workshop per the prompt's explicit designation.
- `market-landscape-scan.md`: 1 entry, hard (`foundation-section: Positioning statement`).
- `objective-setting.md`: 1 entry, hard (`foundation-section: Brand purpose`).
- `capacity-envelope.md`: 1 entry, hard (`foundation-section: Brand purpose`).
- `kpi-definition.md`: 1 entry, hard (`foundation-section: Audience`).
- `positioning.md`: 2 entries, both hard (`foundation-section: Positioning statement`, `The three words`).
- `conversion-hub.md`: 2 entries, both soft (`brand-artefact: messaging-hierarchy-v1.md`, `discovery-session: jobs-to-be-done-v1.md`).
- `race-structuring.md`: 1 entry, hard (`foundation-section: Audience`).
- `tactical-mandate.md`: 2 entries — 1 hard (`foundation-section: Core message`), 1 soft (`brand-artefact: voice.yaml`).

Every file declares at least one Consumes entry (Content Requirements minimum); no upstream artefact is invented — every `foundation-section:` title (`Brand purpose`, `Positioning statement`, `Audience`, `Core message`, `The three words`) was verified against the real H2 headings in `.context/discovery/subjects/wp-component-editor/foundation.md` (full list: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance — 8 sections total, matching the spec's "8 H2 sections" claim), and every `discovery-session:`/`brand-artefact:` filename was verified against the live `ls` of the respective sessions/syntheses directories before citing (see Lessons applied below for the exact verification commands run).

**Registry-sync statement.** All nine proposed ids kept — `.frameworks/marketing/routes/init/SKILL.md` File 1 was not edited. Confirmed via per-id `rg -F "id: {id}"` and `rg -F "file: {id}.md"` against the registry file: all nine ids and file pointers match byte-for-byte (see self-check output below).

**Three role anchors.** `market-landscape-scan.md`'s Facilitator notes states live web research is a REQUIRED facilitation move (the workshop 1b anchor); `capacity-envelope.md`'s Facilitator notes carries the full capacity-adversary posture and states the workshop writes into `cycle.yaml`'s `capacity` block without restating its schema (the workshop 1d anchor); `kpi-definition.md`'s Facilitator notes states the workshop writes `kpis.yaml` once per cycle with stable ids referenced-never-redefined downstream, referencing the canonical schema in the init SKILL without restating it (the workshop 1e anchor).

**Recorded placements.** Referral-first counsel: `tactical-mandate.md`, Facilitator notes section, with the full evidence figures (75–84% top client source, ~70% unsystematised, highest-converting/fastest-payback) stated per the spec's evidence bullets. Named key: `Referral-first placement: tactical-mandate.md — Facilitator notes` (also embedded verbatim inside the authored file itself, immediately after the Facilitator notes prose, for mechanical parsing).

**Self-check output** (run against the on-disk state at handoff time):

```
$ ls .frameworks/marketing/templates/frameworks/
audience-positioning-inputs.md
capacity-envelope.md
conversion-hub.md
kpi-definition.md
market-landscape-scan.md
objective-setting.md
positioning.md
race-structuring.md
tactical-mandate.md

$ rg -c '^## ' .frameworks/marketing/templates/frameworks/*.md
audience-positioning-inputs.md:5
capacity-envelope.md:5
conversion-hub.md:5
kpi-definition.md:5
market-landscape-scan.md:5
objective-setting.md:5
positioning.md:5
race-structuring.md:5
tactical-mandate.md:5

# Per-id registry parity (all nine matched, byte-identical):
$ for id in audience-positioning-inputs market-landscape-scan objective-setting \
    capacity-envelope kpi-definition positioning conversion-hub race-structuring \
    tactical-mandate; do
    rg -F "id: $id" .frameworks/marketing/routes/init/SKILL.md
    rg -F "file: $id.md" .frameworks/marketing/routes/init/SKILL.md
  done
  - id: audience-positioning-inputs      file: audience-positioning-inputs.md
  - id: market-landscape-scan            file: market-landscape-scan.md
  - id: objective-setting                file: objective-setting.md
  - id: capacity-envelope                file: capacity-envelope.md
  - id: kpi-definition                   file: kpi-definition.md
  - id: positioning                      file: positioning.md
  - id: conversion-hub                   file: conversion-hub.md
  - id: race-structuring                 file: race-structuring.md
  - id: tactical-mandate                 file: tactical-mandate.md
(all 18 lines matched; zero misses)
```

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — applied. Before drafting, I read the immediate predecessor's output in full: `.context/praxis/specs/marketing-framework/tasks/mf-1-3/handoffs/generator-result-1.md` (the schema-authorship handoff) plus the live `.frameworks/marketing/routes/init/SKILL.md` itself (File 1 registry and File 2 framework-detail schema). I then cross-checked my nine authored files against File 2's exact five-section order and the Consumes citation shape shown in File 3's `session.md` provenance-citations example (`foundation-section:`, `discovery-session:`, `brand-artefact:` prefixes) — confirming the short-label citation shape rather than a full-path shape (see Deviations). I additionally read the sibling-framework donor (`.frameworks/brand/templates/frameworks/voice-system.md`) as the two-predecessor extension requires when a task has multiple upstream precedents — the donor's register (prose density, coverage-map granularity of 4–6 lenses, Primary-sources citation format) is directly reflected in all nine files' Facilitator notes density and lens counts.

**`spec-assumption-verification`** (weight 3) — applied. Per Step 1.6, I did not assume any upstream artefact existed — I ran live verification before citing: `rg -n '^##? '` against `.context/discovery/subjects/wp-component-editor/foundation.md` to confirm the real 8 H2 titles (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) before using any of them in a `foundation-section:` entry; `ls .context/discovery/subjects/wp-component-editor/sessions/` to confirm `ideal-client-v1.md`, `empathy-map-v1.md`, `jobs-to-be-done-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md` exist verbatim before citing any as `discovery-session:` entries — and I deliberately did NOT cite any other discovery session in that directory (e.g. `dunford-positioning-v1.md`, `golden-circle-v1.md`) even though they exist, because the spec's Requirement 9 names only the five audience-layer sessions as sanctioned consumption paths; `rg -n -A3 -B3 'marketing'` against `.context/brand/subjects/wp-component-editor/system/voice.yaml` to confirm the `marketing:` tone-by-context entry exists at the location cited before referencing it; `ls .context/brand/subjects/wp-component-editor/sessions/ .context/brand/subjects/wp-component-editor/syntheses/` to confirm `messaging-hierarchy-v1.md` exists before citing it in `audience-positioning-inputs.md`, `conversion-hub.md`, and `tactical-mandate.md`.

**`two-pass-acceptance-audit`** (weight 3) — applied via the Acceptance Reasoning section above, which is a substantive contract-to-evidence mapping rather than boilerplate: it maps the 9-file/5-4-split inventory, the five-section spine (with a live `rg -c` re-run), the per-file Consumes gate-posture enumeration, the registry-sync statement (with a live per-id `rg -F` re-run against the registry), the three role anchors, and the recorded referral-first placement — each claim paired with the exact grep or read that verifies it, so the evaluator's Phase A can replay every check named here rather than re-deriving them from scratch.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` per the task prompt's Output Format instruction.
