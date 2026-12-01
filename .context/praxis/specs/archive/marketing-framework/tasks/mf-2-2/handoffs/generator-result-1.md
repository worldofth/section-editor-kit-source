## What was implemented

Authored the nine Category 1–2 seed question corpora at `.frameworks/marketing/templates/questions/{framework-id}/` — one directory per framework from mf-2-1's authoritative id set (`audience-positioning-inputs`, `market-landscape-scan`, `objective-setting`, `capacity-envelope`, `kpi-definition`, `positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate`), each containing an `index.yaml` (File 5 schema) plus one question-detail markdown file per question (File 6 schema). No id renames occurred at mf-2-1, so the directory names match the registry's proposed set exactly; no registry backport was needed.

62 questions total across the nine corpora (7 each for eight frameworks, 6 for `race-structuring`, which carries only 4 coverage-map lenses instead of 5). Every coverage-map lens across all nine frameworks is reached by at least one question — most lenses by exactly one, with a subset of lenses per framework carrying a second question where the lens supported real facilitation depth (see the Acceptance Reasoning lens/count table below for the full per-framework breakdown).

Questions are strictly question-shaped per assumption A3 — none embeds a platform name, a channel-fashion premise, or an answer as its own framing. Where a question references a channel at all (conversion-hub's segment/destination questions, capacity-envelope's activity-costing questions), it does so as a neutral placeholder ("a channel," "a named channel") rather than naming a current platform. The three named facilitation postures surface as intended: `capacity-envelope`'s seven questions make the subject produce the hours/budget/cost arithmetic themselves rather than accepting the facilitator's numbers passively; `objective-setting`'s questions distinguish input-based from outcome-based framing and pair every assumption-surfacing question with the `first-quarterly` revisit-tag mechanism; `market-landscape-scan`'s seven questions are written to set up the live-research move explicitly (four of the seven Deployment-hints sections instruct the facilitator to perform an actual live look, not reason from memory); the referral-first counsel lands in `tactical-mandate` per mf-2-1's recorded placement key, with two dedicated questions (`last-five-referrals-source`, `referral-dismissal-check`) that ground the counsel in the subject's own history rather than reciting the statistic; `conversion-hub`'s seven questions work through the site's role concretely per segment (destination, action, friction) with the term "conversion hub" never re-defined; `race-structuring`'s six questions operate strictly in the four-stage reach/act/convert/engage vocabulary, with one question (`stage-vocabulary-discipline`) directly addressing and redirecting a felt need for a fifth ("Plan") stage.

## Files changed

Nine new `index.yaml` files and 62 new question-detail `.md` files, all under `/data/projects/wp-component-editor/.frameworks/marketing/templates/questions/`:

- `audience-positioning-inputs/index.yaml` + 7 question files (`audience-tiers-marketing-relevance-check.md`, `audience-tier-language-shift.md`, `positioning-still-true-check.md`, `inherited-vs-earned-language.md`, `message-layers-reuse-vs-rewrite.md`, `voice-fit-marketing-silence-check.md`, `unresolved-tension-marketing-surface.md`) — retrieval/transposition-postured questions per the framework's consumption-heavy role.
- `market-landscape-scan/index.yaml` + 7 question files (`current-competitor-choice.md`, `competitor-claim-shift.md`, `market-condition-shift-since-last-look.md`, `stale-landscape-check.md`, `channel-viability-current-read.md`, `opportunity-gap-underserved-need.md`, `pricing-framing-contrast.md`) — live-research-postured questions.
- `objective-setting/index.yaml` + 7 question files (`current-baseline-known-vs-guessed.md`, `baseline-first-cycle-honesty.md`, `input-or-outcome-honest-check.md`, `objective-graduation-readiness.md`, `evidence-behind-target.md`, `objective-race-stage-home.md`, `capacity-plausibility-raised-eyebrow.md`) — input-vs-outcome and assumption-tagging discipline.
- `capacity-envelope/index.yaml` + 7 question files (`realistic-weekly-hours.md`, `seasonal-variance-honesty.md`, `per-activity-true-cost.md`, `minimum-viable-cadence.md`, `monthly-budget-ceiling.md`, `summed-commitment-vs-envelope.md`, `what-comes-off-the-table.md`) — capacity-adversary arithmetic-production questions.
- `kpi-definition/index.yaml` + 7 question files (`one-kpi-per-objective.md`, `kpi-stability-commitment.md`, `kpi-race-stage-fit.md`, `business-impact-or-engagement.md`, `realistic-baseline-and-target.md`, `exact-source-of-truth.md`, `kpi-vagueness-check.md`).
- `positioning/index.yaml` + 7 question files (`differentiation-against-current-competitor.md`, `audience-fit-check.md`, `category-still-clear.md`, `what-to-lead-with-this-cycle.md`, `multi-facet-position-priority.md`, `emphasis-vs-position-change.md`, `drift-signal-check.md`).
- `conversion-hub/index.yaml` + 7 question files (`segment-destination-page.md`, `no-dedicated-path-check.md`, `segment-specific-action.md`, `undefined-segment-action-gap.md`, `channel-to-hub-routing.md`, `what-happens-after-conversion.md`, `friction-point-for-segment.md`).
- `race-structuring/index.yaml` + 6 question files (`stage-fit-check.md`, `stage-vocabulary-discipline.md`, `primary-vs-secondary-stage.md`, `plan-stage-non-question.md`, `mix-lopsidedness-check.md`, `convert-or-engage-neglect.md`) — the framework's four-lens coverage map yields a slightly smaller corpus, consistent with the sizing directive.
- `tactical-mandate/index.yaml` + 7 question files (`mandate-in-one-sentence.md`, `mandate-shape-per-tactic.md`, `last-five-referrals-source.md`, `referral-dismissal-check.md`, `mandate-against-envelope.md`, `explicit-non-goal.md`, `tempting-off-mandate-idea.md`) — carries the referral-first counsel per mf-2-1's recorded placement.

No definition-file edits, no Category 3–6 corpora, no `.context/marketing/` writes, no edits to the init SKILL, category files, `routes.md`, dispatch skill, or `.frameworks/README.md`.

## Deviations

None from the task's approach. One sizing note: `race-structuring` carries 6 questions rather than the 7 authored for its siblings, because its coverage map has only 4 lenses (`stage-vocabulary-fix`, `primary-secondary-tagging`, `plan-stage-dissolution`, `stage-balance-check`) against the other eight frameworks' 5 lenses — 6 questions gives two lenses a second question and two lenses one each, staying inside the 6–10 sizing band and preserving the same "roughly half the lenses get a second question" density as the other eight corpora rather than forcing a 7th question that would pad a lens artificially. This is a sizing decision responsive to the framework's own coverage map, not a structural deviation — the index-schema shape, detail-file spine, and weight/status defaults are identical across all nine corpora.

## Coordination notes

None — this task's deliverable is additive to mf-2-1's definition files and does not touch a sibling task's files. No cross-task file edits, no out-of-scope-but-discovered prerequisites. The one dependency worth naming explicitly for mf-3-2 (the successor Category 3–6 corpus task): mf-3-2 should read this handoff as its immediate predecessor per `cross-category-schema-parity-via-predecessor-read`, and will find the same index-schema and detail-spine shape reflected here as in mf-1-3's canonical schema — this corpus introduced no local variance for mf-3-2 to inherit accidentally.

## Acceptance Reasoning

**Nine corpus directories against the authoritative id set.** `ls .frameworks/marketing/templates/questions/` returns exactly nine directories, matching mf-2-1's authoritative (unrenamed) id set byte-for-byte: `audience-positioning-inputs`, `capacity-envelope`, `conversion-hub`, `kpi-definition`, `market-landscape-scan`, `objective-setting`, `positioning`, `race-structuring`, `tactical-mandate`.

**Per-corpus question count and lens coverage** (every coverage-map lens has ≥1 question):

| Framework | Category | Questions | Lens → question count |
|---|---|---|---|
| audience-positioning-inputs | situation-objectives | 7 | audience-tiers→2, positioning-anchor→1, message-carryover→2, voice-fit-check→1, unresolved-tensions→1 |
| market-landscape-scan | situation-objectives | 7 | competitor-landscape→2, market-conditions→2, channel-viability→1, opportunity-gaps→1, pricing-and-framing-signals→1 |
| objective-setting | situation-objectives | 7 | current-baseline→2, input-vs-outcome-framing→2, assumption-surfacing→1, objective-to-race-mapping→1, capacity-sanity-check→1 |
| capacity-envelope | situation-objectives | 7 | time-inventory→2, activity-costing→1, sustainable-floor→1, budget-ceiling→1, envelope-arithmetic-pushback→2 |
| kpi-definition | situation-objectives | 7 | objective-to-kpi-mapping→2, race-stage-tagging→1, kpi-type-classification→1, baseline-and-target→1, source-of-truth→2 |
| positioning | strategy | 7 | differentiation-check→1, audience-fit→1, category-framing→1, emphasis-selection→2, consistency-guard→2 |
| conversion-hub | strategy | 7 | destination-mapping→2, segment-to-action→2, reach-act-to-hub-flow→1, convert-engage-mechanics→1, friction-audit→1 |
| race-structuring | strategy | 6 | stage-vocabulary-fix→2, primary-secondary-tagging→1, plan-stage-dissolution→1, stage-balance-check→2 |
| tactical-mandate | strategy | 7 | mandate-synthesis→1, channel-content-campaign-steer→1, referral-partnership-priority→2, capacity-alignment-check→1, non-goals→2 |

Total: 62 questions. Every lens in every framework's `coverage-lenses` array is reached by at least one question (minimum 1, maximum 2); no lens has zero questions; no question tags a lens absent from its own framework's `coverage-lenses` array (verified — see self-check below).

**Index-schema conformance (File 5 keys only, hyphenated).** Every `index.yaml`'s top-level keys, in order, are exactly `framework-id`, `framework-category`, `coverage-lenses`, `questions` — no extra keys, no underscored forms. `framework-category` is `situation-objectives` for the five Category 1 frameworks and `strategy` for the four Category 2 frameworks, matching mf-2-1's registry categorisation exactly. Every question entry carries exactly the six File-5 fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) with `weight: 3` and `status: active` throughout — no deviation from the seed default anywhere in the 62 entries (verified below).

**Detail-spine conformance.** Every one of the 62 question-detail files has exactly one H1 (the question text as asked) and exactly four H2 headings in fixed order — `Purpose`, `Expectation`, `Deployment hints`, `History` — with no YAML frontmatter and no extra top-level sections (verified via a batch spine check below; zero exceptions across all 62 files). Every `History` section carries exactly the two schema-specified bullets (`- source:` and `- weight history:`), never the brand donor's extra `- created:` line — the donor's granularity and register informed prose density, not its schema.

**History citation honesty.** Sources split three ways per the task's citation discipline: questions genuinely derived from a framework's own Primary sources cite that author + work (e.g., `race-structuring`'s and `conversion-hub`'s Chaffey-RACE-derived questions, `positioning`'s Dunford/Ries-and-Trout-derived questions, `market-landscape-scan`'s PR-Smith-5Cs-derived competitor/climate questions); questions drawing on the spec's own synthesised research corpus cite that corpus by name (`capacity-envelope`'s seven questions and `tactical-mandate`'s two referral questions, matching the same "this project's own synthesis" framing each framework's own Primary sources section uses for those exact figures); original facilitation questions with no external lineage are cited "authored for the seed corpus, 2026-07-20" — never an invented attribution. Every `weight history` reads `[initial: 3 at 2026-07-20]` with no fabricated prior history.

**Self-check output** (run against on-disk state at handoff time):

```
$ ls .frameworks/marketing/templates/questions/
audience-positioning-inputs  conversion-hub  market-landscape-scan  positioning       tactical-mandate
capacity-envelope            kpi-definition  objective-setting     race-structuring

$ for d in .frameworks/marketing/templates/questions/*/; do echo "$d: $(ls "$d" | wc -l) files"; done
audience-positioning-inputs/: 8 files   (1 index.yaml + 7 question files)
capacity-envelope/: 8 files
conversion-hub/: 8 files
kpi-definition/: 8 files
market-landscape-scan/: 8 files
objective-setting/: 8 files
positioning/: 8 files
race-structuring/: 7 files              (1 index.yaml + 6 question files)
tactical-mandate/: 8 files

# Per-corpus framework-id vs directory-name check (all nine matched):
audience-positioning-inputs -> framework-id: audience-positioning-inputs
capacity-envelope -> framework-id: capacity-envelope
conversion-hub -> framework-id: conversion-hub
kpi-definition -> framework-id: kpi-definition
market-landscape-scan -> framework-id: market-landscape-scan
objective-setting -> framework-id: objective-setting
positioning -> framework-id: positioning
race-structuring -> framework-id: race-structuring
tactical-mandate -> framework-id: tactical-mandate

# Underscored-variant anti-grep (zero hits):
$ rg -n 'framework_id|coverage_lenses|framework_category|total_questions|weight_scale' .frameworks/marketing/templates/questions/
(no output — zero hits)

# Portability anti-grep (zero hits):
$ rg -ni 'sek\b|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|wordpress' .frameworks/marketing/templates/questions/
(no output — zero hits)

# H2 spine check — all 62 files return exactly the four required headings in order:
## Purpose|## Expectation|## Deployment hints|## History
(verified individually across all 62 files; zero exceptions)

# weight/status uniformity check:
$ rg -o 'weight: \d+' .frameworks/marketing/templates/questions/*/index.yaml | sort -u
weight: 3
$ rg -o 'status: \S+' .frameworks/marketing/templates/questions/*/index.yaml | sort -u
status: active

# file: pointer resolution check: all 62 file: entries across all nine index.yaml resolve to an existing file — zero misses.

# Total question count per index.yaml:
audience-positioning-inputs: 7   capacity-envelope: 7   conversion-hub: 7
kpi-definition: 7                market-landscape-scan: 7   objective-setting: 7
positioning: 7                   race-structuring: 6        tactical-mandate: 7
(total: 62)
```

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — applied. Before drafting, I read the immediate predecessor's output in full: `.context/praxis/specs/marketing-framework/tasks/mf-2-1/handoffs/generator-result-1.md`, which supplied the authoritative (unrenamed) nine-id set, the full lens inventory per framework (which I cross-checked directly against each framework definition file's own `## Coverage map` rather than trusting the handoff's restatement alone — both matched exactly), and the recorded referral-first placement key (`tactical-mandate.md — Facilitator notes`), which I applied by placing the two referral questions in `tactical-mandate`'s corpus. I additionally read all nine framework definition files under `.frameworks/marketing/templates/frameworks/` in full (Purpose, Coverage map, Facilitator notes, Consumes, Primary sources) rather than relying on mf-2-1's handoff summaries, per the prompt's explicit instruction that the definition files are the authoritative source for lens ids and facilitator postures. I read `.frameworks/marketing/routes/init/SKILL.md` File 5 and File 6 verbatim as the canonical index/detail schema, and pinned File 5's schema as authoritative over the brand donor's schema per the task's explicit directive — confirmed via the zero-hit underscored-variant anti-grep above, which would have caught any accidental import of the donor's `framework_id`/`coverage_lenses`/`total_questions`/`weight_scale` keys.

**`two-pass-acceptance-audit`** (weight 3) — applied via the Acceptance Reasoning section above, which is a substantive contract-to-evidence mapping rather than boilerplate: it maps the nine-directory inventory against the authoritative id set, the full per-framework lens/question-count table (Pass-1-enumerable, Pass-2-verifiable), the index-schema key-order conformance, the detail-file spine conformance, and the citation-honesty discipline — each claim paired with the exact `ls`/`rg` command that verifies it, embedded verbatim in the Self-check output block, so the evaluator's Phase A can replay every check named here rather than re-deriving them from scratch.

**`three-layered-portability-discipline`** (weight 3, prescribed by the task's Portability Directive) — applied. Layer 1 (prompt directive): followed the task's explicit banned-identifier list (`sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, project tooling references) by writing every question in neutral, project-agnostic language — no subject examples use anything but generic phrasing ("a competitor," "a named channel," "your ideal client"). Layer 2 (canonical placeholder content via static context): the brand donor corpus (`voice-system`) was read as the register/granularity donor only, per the task's explicit pin that its schema does not win; no donor content was copied verbatim. Layer 3 (evaluator confirmatory grep): ran the portability anti-grep myself as a self-check (shown above, zero hits) so the evaluator's own re-run of the same grep replays a check I already performed rather than discovering a fresh defect.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` per the task prompt's Output Format instruction.
