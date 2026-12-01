# Evaluator Result: mf-3-2

Iteration: 1
Deliverable: eight Category 3–6 seed question corpora under `.frameworks/marketing/templates/questions/{channel-plan,pillar-cluster-architecture,repurposing-engine,production-workflow,editorial-calendar,campaign-plan,measurement-setup,reporting-rhythm}/`, completing the 17-corpus set.

This is a markdown/YAML-only task (`validations: []`). Phases run per the task-specific evaluator prompt: S, P, Po (active), A (active, `two-pass-acceptance-audit` prescribed), Q. Phase C skipped — `spec-assumption-verification` is not in this task's `lessons` array (`[cross-category-schema-parity-via-predecessor-read, two-pass-acceptance-audit]`).

# Mechanical Results

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

No `errors` section — no mechanical checks apply and no check failed.

# Phase S — Structural Verification

1. **Authoritative id set.** `ls .frameworks/marketing/templates/frameworks/` returns 17 definition files (mf-2-2's nine plus mf-3-1's eight: `channel-plan.md`, `pillar-cluster-architecture.md`, `repurposing-engine.md`, `production-workflow.md`, `editorial-calendar.md`, `campaign-plan.md`, `measurement-setup.md`, `reporting-rhythm.md`). No renames landed at mf-3-1.
2. **17 corpus directories.** `ls .frameworks/marketing/templates/questions/` returns exactly the same 17 names (diffed byte-for-byte against the definition-file basenames — zero deltas). No definition without a corpus, no corpus without a definition. No instance-suffixed directories exist for either repeatable framework — exactly one `channel-plan/` and one `campaign-plan/` directory each.
3. **Per-corpus contents.** Each of the eight new corpora has exactly 8 files: one `index.yaml` plus 7 question `.md` files (56 total, confirmed by direct listing). Every `file:` pointer in every new `index.yaml` resolves to an existing sibling file — no orphans, no dangling pointers (cross-checked by listing each directory and reconciling against each index's `file:` values).
4. **Index schema (File 5).** Located `### File 5 of 14` in `.frameworks/marketing/routes/init/SKILL.md` (lines 484–515). All eight new `index.yaml` files carry exactly the four top-level keys `framework-id`, `framework-category`, `coverage-lenses`, `questions`, in that order; `framework-id` byte-matches its directory name in all eight cases. `framework-category` values verified against the registry (`### File 1 of 14`, lines 215–279): `channel-plan` → `channel-plans`, the four content-system frameworks → `content-system`, `campaign-plan` → `campaigns`, `measurement-setup`/`reporting-rhythm` → `measurement` — all eight match the registry exactly, zero drift.
   Underscored-variant / donor-key anti-grep:
   ```
   $ rg -n 'framework_id|framework_category|coverage_lenses|total_questions|weight_scale' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
   SWEEP_DONE exit=1
   ```
   Zero hits, exit=1 as expected.
5. **Detail-file spine.** Automated per-file check across all 56 new files: every file has exactly one H1 and exactly the four H2 headings `## Purpose`, `## Expectation`, `## Deployment hints`, `## History` in that order (224 total H2 lines = 56 × 4, zero mismatches on a per-file exact-match reconciliation). Frontmatter sweep:
   ```
   $ rg -ln '^---' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
   SWEEP_DONE exit=1
   ```
   Zero hits — no frontmatter anywhere in the tree, new or pre-existing.
6. **Scope containment.** `git status --short`:
   ```
    M .context/praxis/specs/marketing-framework/tasks/mf-3-2/handoffs/index.yaml
   ?? .context/praxis/specs/marketing-framework/tasks/mf-3-2/handoffs/generator-result-1.md
   ?? .context/praxis/specs/marketing-framework/tasks/mf-3-2/handoffs/process-reflection-generator.md
   ?? .frameworks/marketing/templates/questions/campaign-plan/
   ?? .frameworks/marketing/templates/questions/channel-plan/
   ?? .frameworks/marketing/templates/questions/editorial-calendar/
   ?? .frameworks/marketing/templates/questions/measurement-setup/
   ?? .frameworks/marketing/templates/questions/pillar-cluster-architecture/
   ?? .frameworks/marketing/templates/questions/production-workflow/
   ?? .frameworks/marketing/templates/questions/reporting-rhythm/
   ?? .frameworks/marketing/templates/questions/repurposing-engine/
   ```
   Only the eight new corpus directories plus task-folder bookkeeping. No definition-file edits, no mf-2-2 corpus edits, no init SKILL/category/routes.md/dispatch-skill/`.frameworks/README.md`/`.context/marketing/` edits.

**Phase S: pass.**

# Phase P — Pattern-Parity

1. **Lens reconciliation (load-bearing cross-file contract).** Extracted each definition's `## Coverage map` lens ids (backtick-wrapped bullets) and diffed against each corpus's `coverage-lenses:` array — byte-for-byte identical, all eight frameworks, both order and content. Independently cross-checked every question's `lens:` value in every `index.yaml` against its own `coverage-lenses:` array — zero invalid lens tags, zero zero-coverage lenses.

   | Framework | Category | Definition lenses (Coverage map) | Corpus `coverage-lenses` | Questions | Lens → question count |
   |---|---|---|---|---|---|
   | channel-plan | channel-plans | channel-fit, cadence-and-format, race-stage-tagging, capacity-cost-check, time-to-results-expectation | identical, same order | 7 | channel-fit→2, cadence-and-format→1, race-stage-tagging→1, capacity-cost-check→2, time-to-results-expectation→1 |
   | pillar-cluster-architecture | content-system | pillar-selection, cluster-mapping, derivative-genuineness-check, pillar-to-mandate-alignment, conversion-hub-cross-reference | identical, same order | 7 | pillar-selection→2, cluster-mapping→1, derivative-genuineness-check→2, pillar-to-mandate-alignment→1, conversion-hub-cross-reference→1 |
   | repurposing-engine | content-system | anchor-selection, derivative-mapping, adaptation-discipline, per-derivative-costing, channel-fit-per-derivative | identical, same order | 7 | anchor-selection→1, derivative-mapping→2, adaptation-discipline→2, per-derivative-costing→1, channel-fit-per-derivative→1 |
   | production-workflow | content-system | idea-intake, stage-progression, capacity-paced-cadence, log-and-calendar-handoff, backlog-hygiene | identical, same order | 7 | idea-intake→1, stage-progression→2, capacity-paced-cadence→2, log-and-calendar-handoff→1, backlog-hygiene→1 |
   | editorial-calendar | content-system | pillar-and-channel-mix, frontmatter-discipline, generated-views-only, campaign-and-derivative-slotting, publishing-rhythm-check | identical, same order | 7 | pillar-and-channel-mix→2, frontmatter-discipline→1, generated-views-only→1, campaign-and-derivative-slotting→1, publishing-rhythm-check→2 |
   | campaign-plan | campaigns | campaign-objective, timeframe-and-window, borrowed-infrastructure-mapping, capacity-cost-check, assumption-tagging | identical, same order | 7 | campaign-objective→1, timeframe-and-window→1, borrowed-infrastructure-mapping→2, capacity-cost-check→1, assumption-tagging→2 |
   | measurement-setup | measurement | source-wiring, baseline-confirmation, target-confirmation, kpi-type-split, candidate-kpi-routing | identical, same order | 7 | source-wiring→2, baseline-confirmation→1, target-confirmation→1, kpi-type-split→1, candidate-kpi-routing→2 |
   | reporting-rhythm | measurement | cadence-selection, review-content-shape, abandonment-risk-check, recovery-framing, decision-closure | identical, same order | 7 | cadence-selection→1, review-content-shape→1, abandonment-risk-check→2, recovery-framing→2, decision-closure→1 |

   No coverage gaps, no invalid lens tags. This matches the handoff's Acceptance Reasoning table exactly.

2. **Against mf-2-2 siblings.** All eight new corpora carry 5 lenses / 7 questions, matching mf-2-2's landed 5-lens-corpus density (`capacity-envelope` is 5 lenses / 7 questions; verified directly). Index key order (`framework-id`, `framework-category`, `coverage-lenses`, `questions`) and entry shape (`id`, `weight`, `lens`, `status`, `summary`, `file`) are identical between `capacity-envelope/index.yaml` and every new corpus's `index.yaml`. Word-count spot-check: `capacity-envelope`'s seven files run 217–252 words; `channel-plan`'s seven files run 221–280 words — comparable density, well within the ±50% guide.
3. **Consistency across the eight new corpora.** Same index key order, same entry shape (six fields per question), same four-H2 detail spine, same register (dense second-person prose, disconfirmation-postured Expectation sections, concrete Deployment-hints follow-ups) across all eight — confirmed via full reads of `channel-plan/` and `campaign-plan/` (all 14 files) plus spot-reads of `pillar-cluster-architecture/pillar-content-routing-destination.md`, `production-workflow/where-ideas-land.md`, `editorial-calendar/generated-view-trust-check.md`, `measurement-setup/new-kpi-or-existing-refined.md`, `measurement-setup/unassigned-measurement-need.md`, `reporting-rhythm/missed-period-is-evidence-not-fault.md`, `repurposing-engine/true-cost-per-derivative.md`.
4. **Instance-neutrality on the repeatable pair.** Read every question H1 and full body in both `channel-plan/` and `campaign-plan/` (14 files, in full). Every H1 and every Purpose/Expectation paragraph addresses "this channel" / "this channel instance" or "this campaign" generically — zero platform names, zero instance-specific premises outside Deployment hints. Platform-name grep:
   ```
   $ rg -in 'linkedin|instagram|tiktok|facebook|twitter|youtube|substack|podcast|newsletter|email' .frameworks/marketing/templates/questions/channel-plan/ .frameworks/marketing/templates/questions/campaign-plan/
   ```
   Four hits, all inside `## Deployment hints` paragraphs, all explicitly framed as illustrations ("As an illustration only, a podcast instance might…", "Applies for any instance: a launch campaign might borrow…", "a LinkedIn instance might commit to…", "an email-instance session might surface…"). No hit in an H1, Purpose, or Expectation section. Confirmed compliant with the shared-corpus contract.

**Phase P: pass.**

# Phase Po — Portability Grep (Active)

Task prompt marks this phase ACTIVE (not the default-skip praxis-framework path — this deliverable is framework template content). Three prescribed sweeps, scoped to the deliverable tree:

```
$ rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -i '\bsek\b' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1
```

Zero matches on all three. **Phase Po: pass.**

# Phase A — Two-Pass Acceptance Audit

**Pass 1 — handoff substantiveness.** The generator's Acceptance Reasoning section (`handoffs/generator-result-1.md`, lines 34–157) is not boilerplate. It maps the enumerable contract explicitly: the 8-directory inventory against the authoritative 17-id set; a full per-framework lens/question-count table (reproduced independently above, matching); File 5 index-schema conformance (four hyphenated keys, correct `framework-category` per corpus); detail-spine conformance (H1 + four H2s, no frontmatter); the instance-neutrality claim with a stated two-layer verification method (authoring discipline + spot-grep); citation-honesty discipline (three-way source split); and a replayable self-check block (`ls` counts, framework-id/directory check, underscored anti-grep, portability anti-grep, weight/status uniformity, file-pointer resolution, instance-premise spot-grep with all 14 H1s reproduced verbatim). Every element the task's contract requires is present and mapped to a specific verification command. Pass 1: substantive, not boilerplate.

**Pass 2 — independent verification.** Every claim in the handoff's Acceptance Reasoning was independently re-derived above (Phase S §1–6, Phase P §1–4) using the evaluator's own commands, not the handoff's restated output — the directory count, the lens table, the schema conformance, the detail-spine conformance, and the instance-neutrality claim all reproduce exactly, with no contradiction found. Full spot-read corpus: `channel-plan/` (all 7 files) — required by the prompt as the corpus where the instance-neutrality contract concentrates; read in full, see Phase Q below. Two additional detail files from different corpora, read in full: `measurement-setup/new-kpi-or-existing-refined.md` and `reporting-rhythm/missed-period-is-evidence-not-fault.md` (plus five more spot-reads beyond the minimum, listed in Phase P §3). All qualitative claims hold.

**Phase A: pass.**

# Phase Q — Qualitative Review

Read in full (untracked files, Read not `git diff`, per iteration-1 convention): all eight new `index.yaml` files; `channel-plan/` and `campaign-plan/` in full (14 files); spot-reads across all remaining six corpora (`pillar-cluster-architecture/pillar-content-routing-destination.md`, `pillar-cluster-architecture/derivative-versus-repost.md` names checked via grep context, `production-workflow/where-ideas-land.md`, `editorial-calendar/generated-view-trust-check.md`, `measurement-setup/new-kpi-or-existing-refined.md`, `measurement-setup/unassigned-measurement-need.md`, `reporting-rhythm/missed-period-is-evidence-not-fault.md`, `repurposing-engine/true-cost-per-derivative.md`). Checked against `.context/praxis/specs/marketing-framework/spec.md` (A3, instance-parameterisation, facilitation posture) and the eight definition files.

1. **Question-shaped, not answer-shaped (A3).** Every H1 read is a genuine open question; none embeds an answer, prescribes a cadence, or rests on a current platform mechanic as its premise. Platform-name grep extended to all eight corpora (superset of the Phase P.4 grep, run across the full new-corpus tree) returned only the four Deployment-hint illustration hits already accounted for in Phase P.4 — no additional hits outside `channel-plan`/`campaign-plan` (the other six corpora carry no platform-name tokens at all, consistent with never needing an instance illustration).
2. **Posture service, spot-checked per framework.**
   - `channel-plan`: opens with `audience-already-there` (audience presence before channel choice), closes the capacity envelope with `sustainable-floor-for-cadence`; `honest-time-to-results` sets honest payback expectations. Confirmed by full read.
   - `pillar-cluster-architecture`: `pillar-content-routing-destination.md` explicitly instructs the facilitator to "never let this question drift into redefining what the conversion hub itself is for" — the conversion-hub-cross-reference lens is implemented as a pointer check, not a redefinition, exactly as the definition's Coverage map describes.
   - `repurposing-engine`: `true-cost-per-derivative.md` cites "fifteen to thirty minutes for a genuine adaptation" and the 3–6 multiplier is referenced in the corpus generally; cross-checked the 15–30 min and 3–6 figures against `capacity-envelope.md` (line 19, 21) and `spec.md` (line 20) — byte-identical figures, no fabrication or drift.
   - `production-workflow`: `where-ideas-land.md` opens the idea-to-published path at the intake stage, as the definition's `idea-intake` lens prescribes.
   - `editorial-calendar`: `generated-view-trust-check.md` tests the generated-views-only convention (view is generated from piece files, never hand-maintained) — matches the `generated-views-only` lens exactly; no individual-piece-scheduling question found anywhere in the seven files (index reviewed in full).
   - `campaign-plan`: full read confirms objective (`objective-and-race-stage`), window (`window-boundary-reasoning`), borrowed-vs-fresh infrastructure (`borrowed-versus-built-fresh`, `strip-the-borrowing`), capacity cost (`burst-cost-against-window-envelope`), and a genuine two-question assumption-tagging pair (`evidence-or-guess` → `what-would-prove-it-wrong`, the second explicitly a disconfirmation-and-revisit follow-up to the first).
   - `measurement-setup`: both `unassigned-measurement-need.md` and `new-kpi-or-existing-refined.md` explicitly route any new candidate need back to `kpi-definition`'s authority and state directly that "this workshop never resolves the question by minting or redefining an id itself" — the reference-never-redefine discipline is honoured, not merely claimed.
   - `reporting-rhythm`: `missed-period-is-evidence-not-fault.md` closes the recovery-framing lens on the shame-free posture explicitly; `catch-up-you-would-actually-do.md`'s Purpose paragraph states recovery is "never a debt ledger the subject has to work through" — the only occurrence of "debt ledger" in the tree is this negation, not an instance of the outlawed framing. Debt-ledger anti-grep: `rg -in 'debt|ledger|behind on|catching up on' .frameworks/marketing/templates/questions/reporting-rhythm/*.md` → one hit, confirmed negation-prose.
   - RACE 4-stage sweep: `rg -in 'PRACE|plan, reach|plan stage' .frameworks/marketing/templates/questions/` → one hit, in the pre-existing (mf-2-2, dated 2026-07-20) `race-structuring/plan-stage-non-question.md`, which is a question about the *absence* of a Plan stage (confirms the 4-stage discipline rather than violating it) and is outside this task's deliverable entirely. No hits in any of the eight new corpora.
3. **Detail-file quality.** Expectation sections consistently contrast a generative answer against a named shallow/deflective pattern (not a restatement of Purpose) across every file read. Deployment hints give concrete sequencing guidance (deploy-after/deploy-before ordering relative to sibling questions) and carry instance illustrations explicitly framed as illustrations. History `- source:` lines split three ways as the handoff describes — author+work (Chaffey/Smith, 6 occurrences across the eight corpora), project research-corpus synthesis (14 occurrences, several explicitly held "byte-accurate" to `capacity-envelope.md`), and "authored for the seed corpus, 2026-07-21" (36 occurrences) — zero invented attributions found; generic-attribution anti-grep (`rg -in 'industry research|marketing experts|various sources' .frameworks/marketing/templates/questions/`) returned zero hits. All 56 `- weight history:` lines read `[initial: 3 at 2026-07-21]` — confirmed via grep, zero deviations.
4. **Weights and status.** `weight: 3` and `status: active` throughout all 56 question entries and all 56 detail files — confirmed via `rg -o` uniqueness checks, no exceptions.
5. **Style.** Prose in every file read follows `.frameworks/marketing/references/communication-style.md` — flowing complete-sentence prose, `## History` bullets are the schema-prescribed exception, no excessive bold/italic. Summaries in every `index.yaml` are one-line and informative. No near-duplicate questions found within any corpus across the reads performed.

**Phase Q: pass. No issues found.**

# Verdict

verdict: pass
iteration: 1
