## What was implemented

Authored the eight Category 3–6 seed question corpora at `.frameworks/marketing/templates/questions/{framework-id}/` — one directory per framework from mf-3-1's landed (post-fix) id set: `channel-plan`, `pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`, `campaign-plan`, `measurement-setup`, `reporting-rhythm`. Each contains an `index.yaml` (File 5 schema) plus one question-detail markdown file per question (File 6 schema). No id renames occurred at mf-3-1, so all eight directory names match the registry's ids exactly; no registry backport was needed. This completes the questions tree at 17 corpus directories (mf-2-2's nine plus these eight).

56 questions total, 7 per corpus — every one of the eight frameworks now carries exactly 5 coverage-map lenses (confirmed live against each definition file, not against mf-3-1's iter-1 handoff notes, which record `channel-plan` at a stale 6-lens count — see Deviations), so all eight corpora land at the same 7-question density mf-2-2 established for its 5-lens siblings, with two lenses per corpus receiving a second question and three receiving one. Every coverage-map lens across all eight frameworks is reached by at least one question (full per-framework table in Acceptance Reasoning below).

Questions are strictly question-shaped per assumption A3 — none embeds a platform name, a channel-fashion premise, or an answer as its own framing. The two repeatable corpora (`channel-plan`, `campaign-plan`) are instance-neutral throughout: every question addresses "this channel" or "this campaign," never a named platform or a specific instance, with neutral illustrative examples (email, LinkedIn, podcast for channel-plan; launch for campaign-plan) confined to Deployment hints and explicitly marked as illustrations. The nine named facilitation postures from the task prompt surface as intended: `channel-plan`'s questions open with audience-presence-before-channel-choice and close the envelope arithmetic with a sustainable-floor question; `pillar-cluster-architecture` fixes "content cluster" via a derivative-versus-repost distinction and never redefines "conversion hub"; `repurposing-engine` presses the sober 3–6 multiplier and 15–30 minute per-derivative cost, byte-consistent with `capacity-envelope.md`; `production-workflow` surfaces stage progression, the real bottleneck, and pace-against-envelope; `editorial-calendar` treats the calendar strictly as a system (no individual-piece scheduling question anywhere in the corpus); `campaign-plan` establishes objective, window, borrowed-vs-fresh infrastructure, capacity cost, and a two-question assumption-tagging pair (evidence-or-guess, then a disconfirmation-and-revisit follow-up); `measurement-setup` wires source/baseline/target onto existing KPI ids and routes any new candidate back to kpi-definition without minting an id; `reporting-rhythm` surfaces sustainable cadence, an honest abandonment-risk self-audit, and shame-free recovery framing with zero debt-ledger language anywhere in the corpus (verified by grep below). RACE vocabulary is strictly four-stage throughout — no "Plan" stage appears in any question.

## Files changed

Eight new `index.yaml` files and 56 new question-detail `.md` files, all under `/data/projects/wp-component-editor/.frameworks/marketing/templates/questions/`:

- `channel-plan/index.yaml` + 7 question files (`audience-already-there.md`, `channel-fit-disconfirmation.md`, `cadence-and-format-commitment.md`, `primary-and-secondary-race-stage.md`, `cadence-against-envelope.md`, `sustainable-floor-for-cadence.md`, `honest-time-to-results.md`) — instance-neutral, repeatable-corpus questions covering channel-fit (2), cadence-and-format (1), race-stage-tagging (1), capacity-cost-check (2), time-to-results-expectation (1).
- `pillar-cluster-architecture/index.yaml` + 7 question files (`ground-you-can-own.md`, `pillar-list-survival-cut.md`, `cluster-decomposition.md`, `derivative-versus-repost.md`, `past-pieces-cluster-audit.md`, `pillar-mandate-tie.md`, `pillar-content-routing-destination.md`) — pillar-selection (2), cluster-mapping (1), derivative-genuineness-check (2), pillar-to-mandate-alignment (1), conversion-hub-cross-reference (1).
- `repurposing-engine/index.yaml` + 7 question files (`right-anchor-this-cycle.md`, `derivative-set-from-anchor.md`, `unmapped-channel-gap.md`, `what-changes-per-channel.md`, `strip-to-the-difference.md`, `true-cost-per-derivative.md`, `derivative-shape-fits-destination.md`) — anchor-selection (1), derivative-mapping (2), adaptation-discipline (2), per-derivative-costing (1), channel-fit-per-derivative (1).
- `production-workflow/index.yaml` + 7 question files (`where-ideas-land.md`, `named-production-stages.md`, `bottleneck-stage.md`, `pace-against-envelope.md`, `slack-absorbing-stage.md`, `what-gets-recorded-on-publish.md`, `backlog-that-will-never-move.md`) — idea-intake (1), stage-progression (2), capacity-paced-cadence (2), log-and-calendar-handoff (1), backlog-hygiene (1).
- `editorial-calendar/index.yaml` + 7 question files (`standing-pillar-channel-mix.md`, `absent-pillar-or-channel.md`, `minimum-to-schedule-a-piece.md`, `generated-view-trust-check.md`, `burst-and-derivative-slotting.md`, `rhythm-matches-channel-commitments.md`, `weekly-total-against-envelope.md`) — pillar-and-channel-mix (2), frontmatter-discipline (1), generated-views-only (1), campaign-and-derivative-slotting (1), publishing-rhythm-check (2).
- `campaign-plan/index.yaml` + 7 question files (`objective-and-race-stage.md`, `window-boundary-reasoning.md`, `borrowed-versus-built-fresh.md`, `strip-the-borrowing.md`, `burst-cost-against-window-envelope.md`, `evidence-or-guess.md`, `what-would-prove-it-wrong.md`) — instance-neutral, repeatable-corpus questions covering campaign-objective (1), timeframe-and-window (1), borrowed-infrastructure-mapping (2), capacity-cost-check (1), assumption-tagging (2).
- `measurement-setup/index.yaml` + 7 question files (`exact-read-location.md`, `can-you-pull-it-now.md`, `baseline-still-holds.md`, `target-still-realistic.md`, `impact-or-signal.md`, `unassigned-measurement-need.md`, `new-kpi-or-existing-refined.md`) — source-wiring (2), baseline-confirmation (1), target-confirmation (1), kpi-type-split (1), candidate-kpi-routing (2).
- `reporting-rhythm/index.yaml` + 7 question files (`review-dates-you-can-protect.md`, `what-a-review-must-answer.md`, `review-streak-honesty.md`, `lighter-rhythm-versus-abandoned-rhythm.md`, `catch-up-you-would-actually-do.md`, `missed-period-is-evidence-not-fault.md`, `decision-per-channel-and-pillar.md`) — cadence-selection (1), review-content-shape (1), abandonment-risk-check (2), recovery-framing (2), decision-closure (1).

No definition-file edits, no edits to mf-2-2's nine corpora, no `.context/marketing/` writes, no edits to the init SKILL, category files, `routes.md`, dispatch skill, or `.frameworks/README.md`.

## Deviations

**Consumed mf-3-1's iter-2 (corrected) state, not iter-1.** Per the task prompt's Step 1 framing ("facts in this prompt are hypotheses at dispatch time; the live files win"), I read `mf-3-1`'s `handoffs/index.yaml` first and found two generator iterations (`generator-result-1.md`, `generator-result-2.md`) plus two evaluator iterations. I read both generator handoffs in full. `generator-result-2.md` records that its Finding 3 fix removed the `audience-presence` lens from `channel-plan.md`'s Coverage map (folding its intent into `channel-fit`'s description), taking `channel-plan` from 6 lenses down to 5 — and explicitly flags that its own predecessor's (`generator-result-1.md`'s) Coordination notes lens inventory is now stale for `channel-plan`. I verified the on-disk `channel-plan.md` directly (`rg -n "^- \`"` against its Coverage map) and confirmed exactly 5 lenses, matching iter-2's corrected list, not iter-1's stale 6-lens list. `channel-plan`'s corpus is authored against the live 5-lens Coverage map, giving it 7 questions like its seven siblings rather than the 8 a 6-lens count would have implied under the density rule — this is not a deviation from the task's instructions, it is the task's own "live files win" directive working as designed, called out here because it means all eight Category 3–6 corpora land at a uniform 5-lens / 7-question shape, a cleaner outcome than the mixed 5/6-lens shape the prompt's own proposed framing implied.

No other deviations. All eight corpora were authored to the File 5/File 6 schema without structural variance from each other or from mf-2-2's nine.

## Coordination notes

None. This task's deliverable is additive to mf-3-1's definition files and does not touch a sibling task's files. No cross-task file edits, no out-of-scope-but-discovered prerequisites. The questions tree is now complete at 17/17 corpora; no further predecessor dependency exists for a downstream task to inherit from this one within the current phase.

## Acceptance Reasoning

**Eight corpus directories against the authoritative id set (17 total after this task).** `ls .frameworks/marketing/templates/questions/` returns exactly 17 directories: mf-2-2's nine (`audience-positioning-inputs`, `capacity-envelope`, `conversion-hub`, `kpi-definition`, `market-landscape-scan`, `objective-setting`, `positioning`, `race-structuring`, `tactical-mandate`) plus this task's eight (`channel-plan`, `campaign-plan`, `editorial-calendar`, `measurement-setup`, `pillar-cluster-architecture`, `production-workflow`, `reporting-rhythm`, `repurposing-engine`), matching mf-3-1's authoritative (unrenamed) id set byte-for-byte.

**Per-corpus question count and lens coverage** (every coverage-map lens has ≥1 question; verified via a Python/regex re-parse of each `index.yaml`'s `coverage-lenses:` block cross-checked against every `lens:` tag in its `questions:` block — see self-check output below):

| Framework | Category | Questions | Lens → question count |
|---|---|---|---|
| channel-plan | channel-plans | 7 | channel-fit→2, cadence-and-format→1, race-stage-tagging→1, capacity-cost-check→2, time-to-results-expectation→1 |
| pillar-cluster-architecture | content-system | 7 | pillar-selection→2, cluster-mapping→1, derivative-genuineness-check→2, pillar-to-mandate-alignment→1, conversion-hub-cross-reference→1 |
| repurposing-engine | content-system | 7 | anchor-selection→1, derivative-mapping→2, adaptation-discipline→2, per-derivative-costing→1, channel-fit-per-derivative→1 |
| production-workflow | content-system | 7 | idea-intake→1, stage-progression→2, capacity-paced-cadence→2, log-and-calendar-handoff→1, backlog-hygiene→1 |
| editorial-calendar | content-system | 7 | pillar-and-channel-mix→2, frontmatter-discipline→1, generated-views-only→1, campaign-and-derivative-slotting→1, publishing-rhythm-check→2 |
| campaign-plan | campaigns | 7 | campaign-objective→1, timeframe-and-window→1, borrowed-infrastructure-mapping→2, capacity-cost-check→1, assumption-tagging→2 |
| measurement-setup | measurement | 7 | source-wiring→2, baseline-confirmation→1, target-confirmation→1, kpi-type-split→1, candidate-kpi-routing→2 |
| reporting-rhythm | measurement | 7 | cadence-selection→1, review-content-shape→1, abandonment-risk-check→2, recovery-framing→2, decision-closure→1 |

Total: 56 questions. Every lens in every framework's `coverage-lenses` array is reached by at least one question (minimum 1, maximum 2); the automated re-parse below found zero invalid lens tags (a `lens:` value absent from its own framework's `coverage-lenses`) and zero zero-coverage lenses across all eight corpora.

**Index-schema conformance (File 5 keys only, hyphenated).** Every `index.yaml`'s top-level keys, in order, are exactly `framework-id`, `framework-category`, `coverage-lenses`, `questions` — no extra keys, no underscored forms (confirmed by the anti-grep below). `framework-category` is `channel-plans` for `channel-plan`, `content-system` for the four content-system frameworks, `campaigns` for `campaign-plan`, and `measurement` for the two measurement frameworks — matching the task prompt's explicit per-corpus mapping exactly (verified by direct `rg` re-run below). Every question entry carries exactly the six File-5 fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) with `weight: 3` and `status: active` throughout — no deviation from the seed default anywhere in the 56 entries.

**Detail-spine conformance.** Every one of the 56 question-detail files has exactly one H1 (the question text as asked) and exactly four H2 headings in fixed order — `Purpose`, `Expectation`, `Deployment hints`, `History` — with no YAML frontmatter and no extra top-level sections (verified via an automated per-file heading extraction below; zero exceptions across all 56 files). Every `History` section carries exactly the two schema-specified bullets (`- source:` and `- weight history:`).

**Instance-neutrality claim for the two repeatable corpora.** Verified in two layers. First, I authored every `channel-plan` and `campaign-plan` question using only "this channel" / "this campaign" language, with zero platform names, zero instance-specific premises, and zero answer-shaped framing anywhere in the H1 or body prose outside Deployment hints — the only place a neutral instance example (email, LinkedIn, podcast, launch) appears, and in every such case the sentence is explicitly framed "As an illustration only" before the example. Second, I ran a spot-grep for platform-name tokens (`linkedin|instagram|facebook|twitter|tiktok|youtube|email newsletter|podcast`) against all 14 files in both corpora and confirmed every hit lands inside a `Deployment hints` paragraph carrying the "As an illustration only" framing, never in an H1 — the H1 listing (reproduced in full below) shows zero platform-name occurrences across all 14 question titles.

**History citation honesty.** Sources split three ways per the task's citation discipline: questions genuinely derived from a framework's own stated Primary sources cite that author + work (`channel-plan`'s and `campaign-plan`'s RACE-stage questions cite Chaffey's RACE Framework; `pillar-cluster-architecture`'s mandate-alignment question and `measurement-setup`'s type-split question cite Chaffey/Smith accordingly); questions drawing on the spec's own synthesised research corpus cite that corpus by name (all capacity-cost-check questions across `channel-plan`, `campaign-plan`, and `editorial-calendar`'s weekly-total check cite the solo-practitioner capacity synthesis; `repurposing-engine`'s multiplier and per-derivative-cost questions cite the same synthesis held byte-accurate to `capacity-envelope.md`; `reporting-rhythm`'s abandonment-risk and recovery-framing questions cite the behavioural-abandonment synthesis; `pillar-cluster-architecture`'s pillar-selection/cluster-mapping/derivative-genuineness questions and `production-workflow`'s and `editorial-calendar`'s structural questions cite their respective frameworks' own project-synthesis Primary sources); original facilitation questions with no external lineage are cited "authored for the seed corpus, 2026-07-21" — never an invented attribution. Every `weight history` reads `[initial: 3 at 2026-07-21]` with no fabricated prior history.

**Self-check output** (run against on-disk state at handoff time):

```
$ ls .frameworks/marketing/templates/questions/ | wc -l
17

$ for d in channel-plan pillar-cluster-architecture repurposing-engine production-workflow \
    editorial-calendar campaign-plan measurement-setup reporting-rhythm; do
    echo "$d: $(ls .frameworks/marketing/templates/questions/$d | wc -l) files"
  done
channel-plan: 8 files                  (1 index.yaml + 7 question files)
pillar-cluster-architecture: 8 files
repurposing-engine: 8 files
production-workflow: 8 files
editorial-calendar: 8 files
campaign-plan: 8 files
measurement-setup: 8 files
reporting-rhythm: 8 files
(56 question files total, confirmed by direct glob count)

# Per-corpus framework-id vs directory-name check (all eight matched):
channel-plan -> framework-id: channel-plan
pillar-cluster-architecture -> framework-id: pillar-cluster-architecture
repurposing-engine -> framework-id: repurposing-engine
production-workflow -> framework-id: production-workflow
editorial-calendar -> framework-id: editorial-calendar
campaign-plan -> framework-id: campaign-plan
measurement-setup -> framework-id: measurement-setup
reporting-rhythm -> framework-id: reporting-rhythm

# framework-category per corpus:
channel-plan/index.yaml: channel-plans
pillar-cluster-architecture/index.yaml: content-system
repurposing-engine/index.yaml: content-system
production-workflow/index.yaml: content-system
editorial-calendar/index.yaml: content-system
campaign-plan/index.yaml: campaigns
measurement-setup/index.yaml: measurement
reporting-rhythm/index.yaml: measurement

# Underscored-variant anti-grep (zero hits, entire questions tree):
$ rg -n 'framework_id|coverage_lenses|framework_category|total_questions|weight_scale' .frameworks/marketing/templates/questions/
(no output — zero hits, exit code 1)

# Portability anti-grep (zero hits, eight new corpora):
$ rg -ni -F 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|docker|wordpress' \
    .frameworks/marketing/templates/questions/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}
(no output — zero hits, exit code 1)

# H2 spine check — automated per-file heading extraction, all 56 files return
# exactly ## Purpose|## Expectation|## Deployment hints|## History in order:
(verified programmatically; zero mismatches)

# weight/status uniformity check:
$ rg -o 'weight: \d+' .frameworks/marketing/templates/questions/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}/index.yaml | sort -u
weight: 3
$ rg -o 'status: \S+' .frameworks/marketing/templates/questions/{channel-plan,...}/index.yaml | sort -u
status: active

# file: pointer resolution check: all 56 file: entries across all eight
# index.yaml resolve to an existing file — zero misses.

# Lens coverage re-parse (Python, MULTILINE-aware): zero invalid lens tags,
# zero zero-coverage lenses across all eight corpora — full table above.

# Instance-premise spot-grep — H1s of channel-plan + campaign-plan (14 files):
$ for f in .frameworks/marketing/templates/questions/channel-plan/*.md \
           .frameworks/marketing/templates/questions/campaign-plan/*.md; do head -1 "$f"; done
# Where does your audience already spend attention on this problem...
# What's the weekly time cost of the cadence you just named...
# What cadence and format is this channel instance committing to...
# What would tell you this channel isn't actually right for this audience...
# Realistically, how many weeks or months before this channel...
# Which RACE stage does this channel's activity primarily serve...
# If this channel's cadence has to come down to fit the envelope...
# Which of your existing channels is this campaign riding...
# Summed against whatever's already committed for this window...
# Which decisions in this campaign are you making on genuine evidence...
# What specific objective is this campaign meant to move...
# If you took away everything this campaign is allowed to borrow...
# For the guesses you just named, what would tell you they were wrong...
# Why does this campaign need the window you've given it...
(zero platform-name tokens across all 14 H1s; the only platform mentions in
either corpus are three Deployment-hints illustrations, each explicitly
framed "As an illustration only")

$ git status --short
?? .frameworks/marketing/templates/questions/campaign-plan/
?? .frameworks/marketing/templates/questions/channel-plan/
?? .frameworks/marketing/templates/questions/editorial-calendar/
?? .frameworks/marketing/templates/questions/measurement-setup/
?? .frameworks/marketing/templates/questions/pillar-cluster-architecture/
?? .frameworks/marketing/templates/questions/production-workflow/
?? .frameworks/marketing/templates/questions/reporting-rhythm/
?? .frameworks/marketing/templates/questions/repurposing-engine/
(only the eight new corpus directories touched; nothing else in the repo modified)
```

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — applied. Before drafting, I read `mf-3-1`'s `handoffs/index.yaml` to discover it had two generator iterations, then read both `generator-result-1.md` and `generator-result-2.md` in full — per the lesson's "latest predecessor's pattern wins" extension, `generator-result-2.md`'s corrected `channel-plan` lens count (5, not iter-1's 6) is what I authored against, confirmed by reading the live `channel-plan.md` directly rather than trusting either handoff's restatement. I read all eight Category 3–6 definition files under `.frameworks/marketing/templates/frameworks/` in full (Purpose, Coverage map, Facilitator notes, Consumes, Primary sources), confirming every lens id and facilitation posture against the live files rather than mf-3-1's handoff summaries. I read `.frameworks/marketing/routes/init/SKILL.md` File 5 and File 6 verbatim as the canonical schema, and read mf-2-2's full sibling precedent — `capacity-envelope/index.yaml` in full, two of its detail files (`realistic-weekly-hours.md`, `summed-commitment-vs-envelope.md`) in full, plus a skim of `race-structuring/index.yaml` for a second live example — before drafting, matching its exact density rule (5-lens corpus → 7 questions) and register (dense, specific, second-person prose; disconfirmation-postured Expectation sections; concrete Deployment-hints follow-ups). I read `mf-2-2`'s own generator handoff in full, confirming the File 5/File 6 schemas carried no local variance for this task to inherit accidentally, and that its citation-honesty three-way split (author+work / spec-research-corpus / "authored for the seed corpus") is the pattern to replicate — confirmed via the zero-hit underscored-variant anti-grep above, which would have caught any accidental import of a donor schema's non-canonical keys.

**`two-pass-acceptance-audit`** (weight 3) — applied via the Acceptance Reasoning section above, which is a substantive contract-to-evidence mapping rather than boilerplate: it maps the 8-directory inventory against the authoritative id set, the full per-framework lens/question-count table (Pass-1-enumerable against each framework's live Coverage map, Pass-2-verifiable against each corpus's live `index.yaml`), the index-schema key-order and `framework-category` conformance, the detail-file spine conformance, the instance-neutrality claim with its two-layer verification (authoring discipline plus a replayable spot-grep), and the citation-honesty discipline — each claim paired with the exact `ls`/`rg`/Python command that verifies it, embedded verbatim in the Self-check output block, so the evaluator's Phase A can replay every check named here rather than re-deriving them from scratch.

**`three-layered-portability-discipline`** (weight 3, prescribed by the task's Portability Directive) — applied. Layer 1 (prompt directive): followed the task's explicit banned-identifier list by writing every question in neutral, project-agnostic language — no subject examples reference anything but generic phrasing ("a specific channel," "a named platform export," "this pillar"). Layer 2 (canonical placeholder content via static context): mf-2-2's landed corpora served as the register/density donor, consistent with the task's instruction that File 5/File 6 are the canonical schema; no donor-specific content was copied verbatim, only structural and register conventions. Layer 3 (evaluator confirmatory grep): ran the portability anti-grep as a self-check (shown above, zero hits) so the evaluator's own re-run of the same grep replays a check already performed rather than discovering a fresh defect.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` per the task prompt's Output Format instruction.
