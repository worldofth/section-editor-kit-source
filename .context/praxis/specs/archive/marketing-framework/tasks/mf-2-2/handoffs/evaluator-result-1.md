# Evaluator Result: mf-2-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase S — Structural Verification

1. Authoritative id set established from `ls .frameworks/marketing/templates/frameworks/`: `audience-positioning-inputs`, `capacity-envelope`, `conversion-hub`, `kpi-definition`, `market-landscape-scan`, `objective-setting`, `positioning`, `race-structuring`, `tactical-mandate` (9 definitions).
2. `ls .frameworks/marketing/templates/questions/` returns exactly the same 9 directory names, byte-for-byte. No definition without a corpus directory; no corpus directory without a definition.
3. Per-corpus file count independently verified (not trusting the handoff's count):
   ```
   audience-positioning-inputs/: 8 files (index.yaml + 7 question .md)
   capacity-envelope/:           8 files
   conversion-hub/:              8 files
   kpi-definition/:               8 files
   market-landscape-scan/:        8 files
   objective-setting/:            8 files
   positioning/:                  8 files
   race-structuring/:             7 files (index.yaml + 6 question .md)
   tactical-mandate/:             8 files
   ```
   Every `file:` pointer in every `index.yaml` resolves to an existing on-disk file (spot-checked directly during Phase A Pass 2 reads below; no dangling pointer, no orphan detail file found in any corpus's `ls`).
4. Index-schema (File 5) conformance — read every `index.yaml` directly (not just grepped): all nine carry exactly the four top-level keys `framework-id`, `framework-category`, `coverage-lenses`, `questions`, in that order, no extras. `framework-category` is `situation-objectives` for the five Category 1 corpora and `strategy` for the four Category 2 corpora — matches the definitions' registry categorisation.
   Underscored-variant / donor-key anti-grep:
   ```
   $ rg -n 'framework_id|framework_category|coverage_lenses|total_questions|weight_scale' .frameworks/marketing/templates/questions/
   SWEEP_DONE exit=1
   ```
   Zero hits — confirmed.
5. Detail-file spine:
   ```
   $ rg -n '^## ' .frameworks/marketing/templates/questions/ | wc -l
   248
   ```
   248 = 62 files × 4 headings exactly. Cross-checked that every H2 line matches one of `Purpose`, `Expectation`, `Deployment hints`, `History` (`rg -n '^## ' ... | rg -v 'Purpose|Expectation|Deployment hints|History'` returned nothing). Frontmatter sweep:
   ```
   $ rg -ln '^---' .frameworks/marketing/templates/questions/
   SWEEP_DONE exit=1
   ```
   Zero hits — no frontmatter anywhere in the tree.
6. `git status --porcelain`:
   ```
    M .context/praxis/specs/marketing-framework/tasks/mf-2-2/handoffs/index.yaml
   ?? .context/praxis/specs/marketing-framework/tasks/mf-2-2/handoffs/generator-result-1.md
   ?? .context/praxis/specs/marketing-framework/tasks/mf-2-2/handoffs/process-reflection-generator.md
   ?? .frameworks/marketing/templates/questions/
   ```
   Only the questions tree plus task-folder bookkeeping. No definition-file edits, no init SKILL edits, no category-file edits, no `routes.md`, no dispatch skill, no `.frameworks/README.md`, no `.context/marketing/` writes.

**Phase S: PASS.**

# Phase P — Pattern-Parity

1. **Lens reconciliation** (independently re-derived from each definition's `## Coverage map` H2 block, not from the handoff's restatement): every corpus's `coverage-lenses` array matches its definition's coverage-map lens ids exactly (5 lenses for eight frameworks, 4 for `race-structuring`). Per-framework lens → question-count table, independently computed via `rg -o 'lens: [a-z0-9-]+' index.yaml | sort | uniq -c` against every corpus:

   | Framework | Lenses (def) | Lenses (corpus) | Per-lens question count |
   |---|---|---|---|
   | audience-positioning-inputs | 5 | 5 | audience-tiers→2, positioning-anchor→1, message-carryover→2, voice-fit-check→1, unresolved-tensions→1 |
   | capacity-envelope | 5 | 5 | time-inventory→2, activity-costing→1, sustainable-floor→1, budget-ceiling→1, envelope-arithmetic-pushback→2 |
   | conversion-hub | 5 | 5 | destination-mapping→2, segment-to-action→2, reach-act-to-hub-flow→1, convert-engage-mechanics→1, friction-audit→1 |
   | kpi-definition | 5 | 5 | objective-to-kpi-mapping→2, race-stage-tagging→1, kpi-type-classification→1, baseline-and-target→1, source-of-truth→2 |
   | market-landscape-scan | 5 | 5 | competitor-landscape→2, market-conditions→2, channel-viability→1, opportunity-gaps→1, pricing-and-framing-signals→1 |
   | objective-setting | 5 | 5 | current-baseline→2, input-vs-outcome-framing→2, assumption-surfacing→1, objective-to-race-mapping→1, capacity-sanity-check→1 |
   | positioning | 5 | 5 | differentiation-check→1, audience-fit→1, category-framing→1, emphasis-selection→2, consistency-guard→2 |
   | race-structuring | 4 | 4 | stage-vocabulary-fix→2, primary-secondary-tagging→1, plan-stage-dissolution→1, stage-balance-check→2 |
   | tactical-mandate | 5 | 5 | mandate-synthesis→1, channel-content-campaign-steer→1, referral-partnership-priority→2, capacity-alignment-check→1, non-goals→2 |

   Every lens has ≥1 question (no coverage gap); no `lens:` value found outside its own framework's `coverage-lenses` array. Every count matches the generator handoff's table exactly.

2. **Donor granularity/register comparison** against `.frameworks/brand/templates/questions/voice-system/`: donor has 7 questions, 2429 words total (≈347 words/question). The nine new corpora average roughly 213–246 words/question (e.g. capacity-envelope 1720/7≈246, conversion-hub 1495/7≈214, race-structuring 1338/6≈223) — comparably dense, inside the ±50% density guide. Question counts (6–7 per corpus) are inside the donor-informed 6–10 band. Donor's schema (extra `- created:` line, underscored keys) was correctly NOT imported (confirmed in Phase S item 4).

3. **Cross-corpus consistency**: all nine index.yaml files carry identical key order and identical six-field entry shape (`id`, `weight`, `lens`, `status`, `summary`, `file`); all 62 detail files carry the identical four-H2 spine in the same order; register (second-person, facilitator-voice, generative-vs-shallow contrast pattern in Expectation, concrete sequencing in Deployment hints) is consistent across every corpus sampled (capacity-envelope full corpus, plus market-landscape-scan, conversion-hub, tactical-mandate, race-structuring samples — see Phase A Pass 2 below). No sibling deviates in shape or register.

**Phase P: PASS.**

# Phase Po — Portability Grep (ACTIVE)

```
$ rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/questions/
SWEEP_DONE exit=1
$ rg -i '\bsek\b' .frameworks/marketing/templates/questions/
SWEEP_DONE exit=1
$ rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/questions/
SWEEP_DONE exit=1
```

All three sweeps: zero matches, exit=1. **Phase Po: PASS.**

# Phase A — Two-Pass Acceptance Audit (ACTIVE)

**Pass 1 — handoff substantiveness.** The generator's Acceptance Reasoning section is not boilerplate: it maps the full enumerable contract — nine corpora against the authoritative id set (with the literal `ls` output embedded), the complete per-framework lens/question-count table (all 45 lens-rows across nine frameworks, independently re-derived and confirmed above), File 5 index-schema conformance (four hyphenated keys, byte-matched category values), detail-spine conformance (H1 + four ordered H2s, no frontmatter, verified across all 62 files), and citation-honesty discipline (three-way source split with worked examples). The replayable self-checks (tree `ls`, per-corpus file counts, framework-id/directory match, underscored anti-grep, portability anti-grep, weight/status uniformity, `file:` pointer resolution) are all present as literal command+output blocks. This is a substantive contract-to-evidence mapping.

**Pass 2 — independent verification.**

- **Full corpus spot-read**: `capacity-envelope` — index.yaml plus all 7 detail files (`realistic-weekly-hours.md`, `seasonal-variance-honesty.md`, `per-activity-true-cost.md`, `minimum-viable-cadence.md`, `monthly-budget-ceiling.md`, `summed-commitment-vs-envelope.md`, `what-comes-off-the-table.md`) read in full against the `capacity-envelope.md` definition. All seven questions make the subject produce the hours/cost/budget arithmetic itself (capacity-adversary posture per the definition's Facilitator notes); the arithmetic push-back sequence (`per-activity-true-cost` → `summed-commitment-vs-envelope` → `what-comes-off-the-table`) is coherent and correctly sequenced in Deployment hints; every History cites "this project's discovery research corpus on solo-practitioner marketing capacity, synthesised for the seed corpus, 2026-07-20" — matching the definition's own Primary sources framing for these exact figures, not an invented attribution; every `weight history` reads `[initial: 3 at 2026-07-20]`.
- **Additional detail-file samples across other corpora** (well beyond the required two): `market-landscape-scan/current-competitor-choice.md` and `market-landscape-scan/channel-viability-current-read.md` — both explicitly instruct the facilitator to perform a live look-up, matching the "live-research required move" posture claim; `conversion-hub/segment-destination-page.md` — works the site's role concretely per segment without ever redefining "conversion hub," matching the workshop-framing claim; `tactical-mandate/last-five-referrals-source.md` and `referral-dismissal-check.md` — both ground the referral-first counsel in the subject's own history rather than reciting the statistic, matching the recorded placement claim; `race-structuring/plan-stage-non-question.md` and `stage-vocabulary-discipline.md` — both directly address and redirect a felt need for a fifth stage without ever presenting one, matching the strictly-4-stage claim (confirmed structurally: `race-structuring.md`'s own Coverage map and Purpose sections state the four-stage vocabulary and Plan's dissolution explicitly).
- All handoff claims held under independent re-read; no contradiction found.

**Phase A: PASS.**

# Phase Q — Qualitative Review

1. **Question-shaped, not answer-shaped (A3)**: platform-name grep found one hit — `objective-setting/current-baseline-known-vs-guessed.md` uses "I can pull that from the platform" as a generic illustrative phrase inside an Expectation example, naming no specific platform. Not a finding — it does not embed an answer or rest on a channel-fashion premise. No question anywhere embeds a cadence, a platform mechanic, or an answer as its own premise (confirmed across all samples read).
2. **Posture service**: capacity-envelope's seven questions produce genuine arithmetic (confirmed via full-corpus read above); objective-setting distinguishes input-vs-outcome framing and surfaces evidence bases (`evidence-behind-target.md`, `input-or-outcome-honest-check.md` — read via index summaries and cross-checked lens assignment); market-landscape-scan sets up (does not substitute for) the live-research move (confirmed via two full detail-file reads above); referral coverage lands in `tactical-mandate` with genuine, history-grounded questions (confirmed); conversion-hub carries the workshop framing without redefining the term (confirmed); race-structuring is strictly four-stage — the PRACE/Plan-stage grep hit is confined to `plan-stage-non-question.md`'s own History citation and Purpose/Expectation prose that explicitly redirects the felt need for a fifth stage, never presenting one (confirmed via the definition file's own Purpose paragraph, which states plainly: "this registry never presents a five-stage taxonomy").
3. **Detail-file quality**: Expectation sections consistently contrast generative vs. shallow/deflective answers rather than restating Purpose (confirmed across every file read); Deployment hints give concrete sequencing guidance, often naming the specific sibling question to move to next; generic-attribution anti-grep (`industry research|marketing experts|various sources`) returned zero hits; every `weight history` sampled reads `[initial: 3 at 2026-07-20]` with no fabricated prior history.
4. **Weights and status**: `rg -o 'weight: [0-9]+' .../index.yaml` and `rg -o 'status: \S+' .../index.yaml` both return exactly `weight: 3` and `status: active` uniformly across all nine index files — no exception recorded or needed.
5. **Style**: prose across all sampled files follows `.frameworks/marketing/references/communication-style.md` (flowing sentences, sparing markdown, no bare bullet-fragmenting); summaries are one-line and informative; no near-duplicate questions found within any sampled corpus (each question opens or closes a distinct lens with a distinct facilitation move).

No issues found.

**Phase Q: PASS.**

# Verdict
verdict: pass
iteration: 1
