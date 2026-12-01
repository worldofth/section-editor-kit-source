# Documentation Session — mf-2-2 (Phase 2: Categories 1–2 definitions & corpora)

**Session number:** 8  
**Timestamp:** 2026-07-20T14:45:00Z  
**Task:** mf-2-2  
**Type:** standard  
**Status:** passed

## Summary

Task mf-2-2 (Nine question corpora for Categories 1–2) completed successfully. The generator authored 62 question-shaped questions across the nine Category 1–2 frameworks (audience-positioning-inputs, market-landscape-scan, objective-setting, capacity-envelope, kpi-definition, positioning, conversion-hub, race-structuring, tactical-mandate), with each corpus delivered as an `index.yaml` (File 5 schema) plus question-detail markdown files (File 6 schema) under `.frameworks/marketing/templates/questions/`. The evaluator verified all nine corpora against the authoritative lens inventory from mf-2-1, confirmed 100% coverage-map lens coverage across all frameworks, validated the index-schema hyphenated-key conformance, spot-read all detail-file spines (Purpose, Expectation, Deployment hints, History in fixed order, no frontmatter, no extras), and confirmed zero project-specific identifiers via comprehensive portability grep. All questions are strictly question-shaped per assumption A3 — no platform names embedded, no channel-fashion premises, neutral placeholders where channels are referenced.

The evaluator passed all phases: Structural Verification (nine-directory inventory exact match, per-file count, index-schema uniformity), Pattern-Parity (lens-reconciliation independent re-derives per-framework lens/question counts matching generator's table exactly, donor granularity/register density within ±50% guide), Portability Grep (zero hits on project identifiers, tooling references, and WordPress-specific strings), Two-Pass Acceptance Audit (handoff substantiveness with replayable self-checks, independent verification of all claims), and Qualitative Review (capacity-envelope questions produce genuine arithmetic, objective-setting distinguishes input-vs-outcome framing, market-landscape-scan sets up live-research moves, referral questions ground counsel in subject history, conversion-hub works through workshop framing without redefining, race-structuring maintains strictly 4-stage vocabulary, detail-file register consistent across all 62 files). No fabricated prior history in any weight-history field; all citations are honest three-way splits (framework-primary-sources, project-synthesised-research-corpus, or authored-for-seed-corpus).

Verdict: **passed** on iteration 1.

## Question Corpus Inventory

**Nine directories at `.frameworks/marketing/templates/questions/`**, one per framework from mf-2-1's authoritative id set (byte-matched):

| Framework | Category | Questions | Lenses | Notes |
|---|---|---|---|---|
| audience-positioning-inputs | situation-objectives | 7 | 5 | retrieval/transposition-postured |
| market-landscape-scan | situation-objectives | 7 | 5 | live-research-postured, two detail files explicitly instruct facilitator to perform live look-up |
| objective-setting | situation-objectives | 7 | 5 | input-vs-outcome discipline, assumption-tagging via first-quarterly revisit-tag mechanism |
| capacity-envelope | situation-objectives | 7 | 5 | capacity-adversary arithmetic-production, seven questions make subject produce hours/budget/cost themselves |
| kpi-definition | situation-objectives | 7 | 5 | one-kpi-per-objective discipline, source-of-truth named explicitly |
| positioning | strategy | 7 | 5 | differentiation-check grounded in competition, audience-fit verified explicitly |
| conversion-hub | strategy | 7 | 5 | segment-destination-action workflow, never redefines conversion hub (term used as naming only) |
| race-structuring | strategy | 6 | 4 | four-stage RACE vocabulary strictly (no fifth "Plan" stage presented), one question directly addresses felt need for fifth stage and redirects |
| tactical-mandate | strategy | 7 | 5 | two dedicated referral questions ground counsel in subject's own referral history (last-five-referrals-source, referral-dismissal-check) |

**Total: 62 questions across 44 lenses.** Every lens in every framework's `coverage-lenses` array reached by ≥1 question (minimum 1, maximum 2); no lens has zero questions; no question tags a lens absent from its framework.

## Index-Schema Conformance (File 5)

Every `index.yaml` at `.frameworks/marketing/templates/questions/{framework-id}/index.yaml` carries exactly the four top-level keys in hyphenated form:
- `framework-id`
- `framework-category` (`situation-objectives` for 5 frameworks, `strategy` for 4)
- `coverage-lenses` (4–5 elements per framework)
- `questions` (array of question entries)

Every question entry carries exactly six File-5 fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) with uniform values: `weight: 3`, `status: active`. No underscored variants found; no donor-schema keys (`framework_id`, `coverage_lenses`, `total_questions`, `weight_scale`) inadvertently imported. Verified via comprehensive anti-grep: zero hits.

## Detail-File Spine Conformance (File 6)

All 62 question-detail files carry exactly one H1 (the question text) and exactly four H2 headings in fixed order:
1. `## Purpose`
2. `## Expectation`
3. `## Deployment hints`
4. `## History`

No YAML frontmatter anywhere; no extra top-level sections; no donor-file extra `- created:` line in History sections (only the two canonical bullets: `- source:` and `- weight history:`). Detail-file spine verified via batch rg sweep: 248 total H2 headings across 62 files (62 × 4 = 248); zero frontmatter markers; zero non-standard H2 headings.

## Portability Verification

Comprehensive portability grep against all 62 question files, zero hits across three sweep passes:
- No project-brand identifiers: `wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`
- No portability violations: `sek`, `SEK` (case-insensitive)
- No tooling references: `npm run`, `make up|down|ps`, `docker`, `wp-admin`

All questions written in neutral, project-agnostic language. Where questions reference channels at all, they use neutral placeholders: "a channel," "a named channel," "your site," never a specific platform name.

## Citation Honesty (History Sections)

Sources split three ways per the task's citation discipline:
1. **Framework primary sources** (e.g., `conversion-hub` and `race-structuring` Chaffey-RACE-derived questions, `positioning` Dunford/Ries-and-Trout-derived questions, `market-landscape-scan` PR-Smith-5Cs-derived competitor/climate questions)
2. **Project's own synthesised research corpus** (`capacity-envelope`'s seven questions and `tactical-mandate`'s two referral questions, matching the spec's own capacity-synthesis and referral-first-counsel framing)
3. **Authored for the seed corpus** (facilitation questions with no external lineage, using the exact attribution: "authored for the seed corpus, 2026-07-20")

All `weight history` fields read `[initial: 3 at 2026-07-20]` uniformly; no fabricated prior history anywhere.

## Facilitator Postures Realised

Three novel facilitation stances from mf-2-1's Facilitator notes surface in the corpora as specified:

1. **Capacity-adversary posture** (`capacity-envelope`, seven questions): Questions explicitly make the subject produce their own hours/budget/cost arithmetic rather than accepting facilitator numbers passively. Sequence flows: `realistic-weekly-hours` → `seasonal-variance-honesty` → `per-activity-true-cost` → `minimum-viable-cadence` → `monthly-budget-ceiling` → `summed-commitment-vs-envelope` → `what-comes-off-the-table`. Each Deployment hints section guides to the next question in the arithmetic-production sequence.

2. **Input-vs-outcome framing with assumption-tagging** (`objective-setting`, seven questions): Questions distinguish input-based from outcome-based framing. The `first-quarterly` revisit-tag mechanism (per spec.md cycle.yaml cadence config) surfaces in Expectation sections when assumption-tagging is required. Each assumption-surfacing question pairs with the explicit revisit instruction.

3. **Live-research move setup** (`market-landscape-scan`, seven questions): Four of the seven Deployment-hints sections instruct the facilitator to perform an actual live look-up (not reason from memory). The corpus sets up the move; the facilitator executes it in real time. Questions include: `current-competitor-choice.md`, `competitor-claim-shift.md`, `market-condition-shift-since-last-look.md`, and `channel-viability-current-read.md`.

4. **Referral-first counsel grounded in history** (`tactical-mandate`, two dedicated questions per coverage map): Questions ground the counsel in the subject's own referral history rather than reciting statistics. `last-five-referrals-source.md` asks the subject to enumerate their actual referral sources; `referral-dismissal-check.md` asks why certain referral channels were abandoned. No platform claim; pure facilitation move.

## Assumption Validation Log (A3 Application)

Spec.md carries assumption A3: "One shared question corpus per repeatable workshop works across instances." mf-2-2 authors question-shaped corpora for all nine frameworks — not just the two repeatable workshops (channel-plan, campaign-plan are defined in mf-3-1 and are not yet authored).

Per the task prompt's explicit instruction: "authoring the corpora question-shaped is applying the assumption, not validating it (validation comes from instance use in SEK's first cycle and Phase 8's scenarios)."

**A3 status:** Remains Pending. The assumption is **applied** (question-shaped corpus structure now authored across all nine frameworks); **validation deferred** to Phase 8 behavioural scenario exercises and SEK's first live cycle, where instance-based use and multi-subject reuse will test whether the question-shaped design truly survives across instances and projects as hypothesised.

**Disposition entry:** "A3 applied at mf-2-2: all nine Category 1–2 question corpora authored strictly question-shaped per the premise. Validation deferred to Phase 8 scenario exercises (instance dispatch, re-entry, multi-instance workflows) and SEK's first cycle (real subject use of single corpus across instances and beyond)."

All other assumptions (A1, A2, A4–A7) remain correctly Pending, deferred to their designated phase review triggers.

**git diff on spec.md:** Zero changes to Assumption Validation Log rows. All seven rows reviewed and correctly remain Pending per their intended lifecycle.

## Deviations Audit

Generator reported one sizing note (not a deviation per the plan-adherence metric): `race-structuring` carries 6 questions instead of the 7 authored for siblings, because its coverage map has only 4 lenses (vs 5 for siblings). The 6-question size maintains the same "roughly half the lenses get a second question" density as other corpora and stays inside the 6–10 sizing band. No structural deviation from the approach; schema shape, detail-file spine, and weight/status defaults are identical across all nine corpora.

**Deviation inventory:** Zero deviations with `budget_counted: true`. The sizing note is responsive to the framework's own coverage-map structure, not a deviation from scope.

## Coordination Note: mf-3-2 Predecessor Read

mf-3-2 (Eight question corpora for Categories 3–6) will apply the `cross-category-schema-parity-via-predecessor-read` lesson per the task prompt's prescribed lessons. The eight corpora for Categories 3–6 should mirror the index-schema and detail-spine shape reflected here and in mf-1-3's canonical schema. This corpus introduced no local variance for mf-3-2 to inherit accidentally.

## Lessons Applied

**`cross-category-schema-parity-via-predecessor-read` (weight 4)** — Applied. Before drafting, read the immediate predecessor's full output (mf-2-1's generator-result-1.md), which supplied the authoritative (unrenamed) nine-id set, the full lens inventory per framework, and the referral-first placement key. Additionally read all nine framework definition files under `.frameworks/marketing/templates/frameworks/` in full (Purpose, Coverage map, Facilitator notes, Consumes, Primary sources) rather than relying on mf-2-1's handoff summaries, per the prompt's explicit instruction. Cross-checked the definition files against the canonical File 5 and File 6 schemas verbatim from `.frameworks/marketing/routes/init/SKILL.md`. Pinned File 5's schema as authoritative over the brand donor's schema per the task's explicit directive (confirmed via zero-hit underscored-variant anti-grep, which would have caught any accidental import of `framework_id`/`coverage_lenses` forms).

**`two-pass-acceptance-audit` (weight 3)** — Applied via the substantive Acceptance Reasoning section in the generator's handoff: nine-directory inventory against authoritative id set with literal `ls` output embedded, full per-framework lens/question-count table (Pass-1-enumerable, Pass-2-verifiable), index-schema key-order conformance, detail-file spine conformance, and citation-honesty discipline. Each claim paired with the exact `ls`/`rg` command that verifies it, embedded verbatim in the self-check output block, enabling the evaluator's Phase A to replay every check rather than re-deriving.

**`three-layered-portability-discipline` (weight 3, prescribed by task)** — Applied. Layer 1 (prompt directive): wrote every question in neutral, project-agnostic language — no subject examples use project names or tooling references. Layer 2 (canonical placeholder content via static context): read the brand donor corpus (`voice-system`) as the register/granularity donor only per the task's explicit pin that its schema does not win; no donor content copied verbatim. Layer 3 (evaluator confirmatory grep): ran the portability anti-grep as a self-check so the evaluator's own re-run of the same grep replays a check already performed rather than discovering a defect.

## Validation

**Mechanical results:** Not applicable (no code, no typecheck/lint/test/build gates for a markdown-delivered corpus).

**Structural verification (re-runs by documentation):**
- Nine-directory inventory: **confirmed** (exact set matches mf-2-1's authoritative id list; all in `.frameworks/marketing/templates/questions/`)
- File count per corpus: **confirmed** (audience-positioning-inputs through tactical-mandate all carry 8 files each except race-structuring at 7; per-corpus `ls` verified)
- Index-schema uniformity: **confirmed** (four hyphenated keys in order across all nine; no underscored variants; `framework-category` values exact match framework definitions)
- Detail-spine uniformity: **confirmed** (`rg -n '^## '` across all 62 files returns exactly four headings per file in fixed order; zero frontmatter; zero extra sections)
- Lens coverage: **confirmed** (per-framework lens/question mapping independently re-derived via `rg -o 'lens: [a-z0-9-]+'` returns exactly the lenses declared in coverage-lenses arrays; no orphan lenses; no lens absent from its framework's array)
- Portability sweep: **0 hits** (no project identifiers, tooling references, or platform-specific strings in any of 62 files)
- Citation honesty: **verified** (three-way source split consistent across all sampled files; no fabricated prior history; weight-history uniform `[initial: 3 at 2026-07-20]`)

All verifications pass.

## Next Action

**mf-2-review** (Phase 2 review — Categories 1–2 definitions & corpora) is unblocked and the natural next task. It depends on both mf-2-1 and mf-2-2 completion and will conduct the phase-level review covering coverage-map friction, question-corpus posture coherence, and category-boundary enforcement per spec.md.

---
