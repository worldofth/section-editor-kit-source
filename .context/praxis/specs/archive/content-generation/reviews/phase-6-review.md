# Code Review: content-generation - Phase 6: Log-emit

## Summary

Phase 6 (Log-emit) authors a single praxis generator template, `.context/praxis/templates/generator/log-emit.md`, plus its inline registration in `.context/praxis/templates/composition-diagram.md`. The template is the reusable prompt a future content spec's `log-emit` task runs to land one finished, human-approved content piece (the anchor and/or its channel derivatives) into the existing marketing tree as **two coordinated point-in-time records** — a calendar-piece file and a dated open-key log entry — under a strict **emit-only** single-writer boundary. The phase authors the *mechanism*; it does not run it against a real cycle, so `validations: []` and the behavioural landing ("legible to the marketing review pre-fill") is deferred to a later real-content run by design.

This is a **first review** (no prior `phase-6-review.md` or `phase-6-re-review.md` exists), so no Re-Review Status section applies. The single implementation task, cg-6-1, passed on iteration 1 with no deviations. I re-ran every cross-source parity grep independently against the live marketing templates and routes (not trusting the evaluator's recorded passes) and every load-bearing structural contract holds byte-symmetric. The catalogue registration landed inline on both required surfaces in the generator-template shape. No findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/templates/generator/log-emit.md` | +115 (new) | PASS |
| `.context/praxis/templates/composition-diagram.md` | +18 (pure addition) | PASS |
| `.context/praxis/diagrams/content-generation/content-piece-flow.md` | +4/-2 (updated date + changelog) | PASS |
| `.context/praxis/specs/content-generation/progress/session-017.md` | +77 (new) | PASS |
| `.context/praxis/specs/content-generation/progress/index.yaml` | session-017 registered | PASS |
| `.context/praxis/specs/content-generation/tasks/index.yaml` | cg-6-1 → passed | PASS |
| cg-6-1 handoffs (generator/evaluator/documentation results + reflections + index) | new | PASS |

Git-diff scope (`git diff --stat 04f7c22c..HEAD`) is exactly the phase-6 deliverables plus task bookkeeping — no application source, no `./content/` tree, no real emission into `.context/marketing/`, no edits to the marketing templates/corpus or the sibling content templates (`translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `derivative-generation.md`, `review/content-phase-review.md`). Working tree is clean. The phase's single feat commit is `80869eda [cg-6-1]`.

## Validation Results

This is a markdown/YAML deliverable phase; cg-6-1 carries `validations: []` and there is no runtime surface. The runtime gate rows are `N/A` **by design** (recorded in cg-6-1's manifest and confirmed against `.context/praxis/config/commands.json`, which carries no gate for praxis-template authoring) — the absence is not a finding. The real validation substance is the markdown-review pass and the Appendix A structural-contract re-verification below.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable — no runtime surface |
| Lint | N/A | markdown/YAML deliverable — no runtime surface |
| Tests | N/A | markdown/YAML deliverable — no runtime surface |
| Build | N/A | markdown/YAML deliverable — no runtime surface |
| Markdown-review (cross-source parity) | PASS | All 9 Appendix A structural contracts hold under independent re-run against the live marketing templates/routes and research §5 |

**Deferred behavioural gate (not a finding).** The plan's behavioural landing for cg-6-1 — "the emission is legible to the marketing review pre-fill" — requires a real emission into a real active marketing cycle, which this praxis-expansion spec does not produce. cg-6-1 correctly ships as `validations: []` markdown authoring; its cross-source parity is verified structurally against the live marketing templates and routes, which is the strongest evidence available at authoring time. This is the same deferral cg-5-1 made for its real-derivative-set validation.

## What's Good

- **Byte-symmetric emission shapes.** Emission 1 lists all seven `calendar-piece.md` frontmatter keys verbatim with identical enum values and hyphenation; Emission 2 reproduces the exact `log.md` grammar. Both carry explicit canonical-source pin sentences ("...any drift is a finding"). The parity is exact under independent re-grep.
- **The two-spelling split is drawn with unusual precision.** The dedicated `## The two spellings` section names the underscored-read (`post_class:` / `derivative_of:` from the working file) vs hyphenated-set (`derivative-of` on the calendar piece) distinction as "a deliberate cross-surface split, not a typo," and forbids normalising in either direction. `race-stage` set-not-read is grounded in a verified fact: `rg 'race.stage' derivative-generation.md` returns zero hits — there is genuinely nothing to read.
- **The AI-structured / human-added split is load-bearing, not decorative.** `engagement:` is explicitly "not yours to write... never fabricate a verdict here," left as a fill-in shape, while the structured records are agent-generated — keeping the human-as-judge boundary the whole spec is built on intact at the emission surface.
- **The emit-only boundary reproduces the live single-writer contract faithfully.** All five prohibitions and the closed-month guard trace verbatim-consistently to the live `log` route Element 3/Boundaries and `review` route Boundaries.
- **The runtime-reverification instruction is present and load-bearing** (line 14), completing the two-level `spec-assumption-verification` discipline the sibling templates carry.
- **Clean single-pass authoring.** No deviations, no retries; the pre-cited catalogue anchors and empty-context/annotated-runtime-read-list shape (per `skill-implementation.md`) produced a discovery-loop-free session.

---

## Section 1: Code Findings

Independent re-verification against the live marketing templates (`calendar-piece.md`, `log.md`), the live `log`/`review` routes, and research-findings §5 surfaced **no findings at any severity**. Every parity grep the phase's quality bar depends on was re-run by this reviewer (see Appendix A) and holds.

### Critical (C)

None.

### High (H)

None. Each of the four High-risk failure modes the task-creation handoff named was independently checked and is absent:
- **Drifted emission key** (`race_stage`/`derivative_of` written *into* the calendar piece) — absent. The only underscored hits in `log-emit.md` (lines 21, 45, 86) are documented READ-side mentions of the derivative working file's own fields; the SET side uses hyphenated `race-stage`/`derivative-of` throughout (lines 40, 43, 63, 80, 86–87).
- **Accretion path** (a review pre-fill, `completed:` write, or cycle/KPI/plan mutation) — absent. The five single-writer prohibitions are enumerated and match the live routes.
- **Fabricated `engagement:` verdict** — absent. `engagement:` is explicitly reserved for the human.
- **Missing runtime-reverification instruction** — present (line 14).

### Medium (M)

None. The cycle-tier model is framed as a legibility check ("You do not emit three different payloads for three cycle tiers"), not a per-tier payload branch; no `post-class:` field is added in any spelling (line 80); the coined keys are correctly framed as open-set extensions, not a schema fork.

### Low (L)

None. Three Low refinements from an initial authoring pass were already folded in at task-creation time (subject-id-not-hardcoded pinning, the `{date}-{slug}` filename softened to research §5's shorthand with a run-time confirm instruction, and the Portability grep's brand tokens named as a reconcilable default rather than a canonical list) — see the cg-6-1 task-creation handoff, "Three Phase-6-review Low refinements."

### Process Observations

#### Common Friction Points

Only one implementation task in the phase, so no cross-task friction aggregation. The sole generator process reflection reports **no friction of note** (`count: 0`). One minor, already-well-understood tooling nuance recurred: the Edit tool required a fresh narrow Read of `composition-diagram.md`'s exact target line range before accepting the edit (a truncated large-file Read did not satisfy it) — resolved on the first retry. This is the same 258 KB catalogue-file friction the reviewer also hit (the file exceeds the 256 KB single-Read limit); it is a tooling artefact, not a prompt problem.

#### Effective Patterns

- Reading `calendar-piece.md`, `log.md`, and both route SKILLs in one parallel batch at session start gave a complete emission-contract picture before authoring began.
- The `rg -F` underscore-drift and brand/domain portability self-checks both ran clean on the first attempt.
- The task prompt pre-citing both `composition-diagram.md` registration anchors (per `skill-implementation.md`'s "new generator-template registration" guidance) let both edits land as single scoped reads rather than paginating the 1200+-line catalogue.

#### Prompt Improvement Recommendations

None traceable to friction. The `skill-implementation.md` backbone with pre-cited registration anchors and the empty-context/annotated-runtime-read-list shape produced a clean single-pass authoring session; nothing in the reflections points to an ambiguous, missing, or conflicting instruction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

cg-6-1's `lessons` array is `[cross-source-schema-parity, spec-assumption-verification]`; session-017's `lessons_applied` records both. Three-step verification for each:

**`cross-source-schema-parity`**
- *Prescribed*: the load-bearing quality bar for this phase — the emission shapes must be byte-symmetric with the live marketing templates/routes, with canonical-source pins and an `rg -F` self-check.
- *Self-reported*: applied at three points (session-017 + generator handoff) — the calendar-piece pin (line 34), the log-grammar pin (line 49), and the underscore-drift self-check; the two-spellings section named as the discipline's sharpest application.
- *Evidence*: **confirmed by independent re-grep.** The seven calendar-piece keys and enums match `calendar-piece.md` exactly; the log grammar and open key set match `log.md`; the review route's Element 2 read keys (`status`, `publish`, `channel`, `race-stage`, `pillar`) are exactly the keys `log-emit.md` writes and names for the monthly tier's read (line 63). Both canonical-source pin sentences are present. Both underscore hits and the set-not-read fact were re-verified. No drift.

**`spec-assumption-verification`** (`template-author-embeds-runtime-reverification` sub-pattern)
- *Prescribed*: two levels — (1) the marketing-shape and path claims trace to the real live sources, and (2) the template ENCODES a run-time re-verification instruction directing its future executing agent to re-read the live sources and let the live file win.
- *Self-reported*: level 1 recorded in the generator handoff (five spec-author assumption corrections verified against live sources); level 2 the sentence at line 14.
- *Evidence*: **confirmed.** Level 1: the five corrections (subject/cycle-scoped paths, two-spelling read/set, `race-stage` set-not-read, one-record/tiers-read-subsets, emit-only boundary + closed-month guard) all trace to the live `log`/`review` routes and `derivative-generation.md` as claimed. Level 2, quoting the carrying sentence verbatim (line 14): *"if any of them disagrees with what this template says about it, **the live file wins**, and you note the drift in your handoff. This is not boilerplate: the marketing tree can drift between when this template was authored and when you run it, and re-verifying against the live sources — rather than trusting this template's frozen snapshot — is exactly what keeps your emission legible to the marketing review that will later read it."* This is the level-2 instruction, present and load-bearing, matching the sub-pattern the sibling templates carry.

Both lessons were **effective in preventive mode** — they demonstrably shaped the deliverable (the pins, the self-check, the two-spellings section, the embedded re-verification sentence) and the failure modes they guard against are absent.

### Suggested Actions

- **New lessons**: none. The two-level `template-author-embeds-runtime-reverification` sub-pattern and the cross-source parity discipline are already captured and applied consistently across cg-2-1, cg-3-2, cg-5-1, and now cg-6-1; nothing new emerged.
- **Weight adjustments**: none recommended. Both lessons applied cleanly without needing a stronger signal.
- **Summary rewrites / deprecations / merges**: none. Both prescriptions were clear enough to guide implementation and neither was violated.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

cg-6-1 has a `task-creation-result.md` handoff (task author intent) to compare against execution:

- **Prompt effectiveness**: high. The generator produced exactly what the task-creation reasoning intended — a generator template in the `translate-to-angle.md` / `draft-de-ai.md` / `derivative-generation.md` authoring family, adapting the single `skill-implementation.md` backbone, with the emit-only boundary, two-spelling reconciliation, coined keys with the AI-structured/human-added split, and cycle-tier legibility framing all landing as authored from the plan's sketch with no design pivot.
- **Prompt issues**: none. No generator struggle was traceable to ambiguous, missing, or conflicting instructions; the reflection reports `count: 0` friction.
- **Template catalogue usage**: the `skill-implementation.md` selection matched the task shape exactly (praxis generator-template authoring). The empty-`context`-array + annotated-runtime-read-list shape was the correct call — snapshots of the live marketing shapes would go stale against the surfaces the emission must mirror.
- **Validations accuracy**: `validations: []` was correct and complete for a markdown template deliverable. The evaluator's `evaluator/prompt-markdown-only.md` adaptation ran the load-bearing Phase C (cross-source parity) with extra weight because both lessons were prescribed, and independently re-greped rather than trusting the generator — exactly what this phase's quality bar requires. The evaluator caught what it should (it independently reproduced all four self-check commands and cross-checked the review-route consumer contract).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cg-6-1 | evaluator-first (generator + `evaluator/prompt-markdown-only.md` + `deviation.md` documentation) | Phase C weighted load-bearing (both lessons prescribed); Phases A/R/Behavioural-S not run (template, not live emission or conversational-skill recording); Phase Po light-touch | None — the deliverable's spine was authored for log-emit, not a mechanical copy of any one donor |

### Pattern Observations

- **Customisation candidates**: none. Single task; the `skill-implementation.md` backbone fit without a repeated cross-task customisation signal.
- **Context removal candidates**: none. The context array was empty by design; nothing unused to remove.
- **Optional step candidates**: none actionable from a single task. (The A/R/Behavioural-S phase omissions are correct for a template-authoring task and already reflected in the `prompt-markdown-only.md` selection, not a base-pipeline change.)
- **Handoff format candidates**: none. Every downstream handoff (evaluator, documentation) parsed cleanly and carried sufficient context.

### Specific Recommendations

None. The catalogue registration for `generator/log-emit.md` **already landed inline** as part of cg-6-1 (a task-author decision to register at authoring time rather than defer to review-fix, following cg-3-2's and cg-5-1's in-task precedent). Both surfaces are present, in the generator-template shape, and in agreement:
- H3 subsection `` ### `generator/log-emit.md` `` under `## Generator Templates` (line 800) — verified via the backtick-aware `rg -c '^### .generator/log-emit'` → `1`, carrying the standard per-subsection shape (what-it-is paragraph, "What it contains" paragraph, "Suited for" list, "Examples" list, "Selection guidance" closing paragraph).
- Matching one-line entry in `## Template Reference` → Generator Templates (line 1173), immediately after the `derivative-generation.md` line, before `mechanical-sweep.md`.

Both name `generator/log-emit.md`; the two surfaces do not disagree. This is the generator-template shape (not cg-4-1's review-template prose shape), which is correct — cg-6-1's deliverable is a generator template, so no Section-1-rename ("Content-Production Findings") applies to it. **No prior-phase carry-forward registration debt is outstanding**: cg-2-1's original deferral was resolved, and cg-3-2/cg-5-1/cg-6-1 all registered in-task. Nothing to route to review-fix.

---

## Phase 6-Specific Analyses

### Appendix A — Log-Emit Structural Contracts

Independently re-verified against the deliverable and the live marketing sources (not the evaluator's recorded passes). Every parity grep was re-run by this reviewer.

| # | Contract | Present? | Evidence — file + sentence | Verdict |
|---|----------|----------|----------------------------|---------|
| 1 | Calendar-piece frontmatter parity (exact `calendar-piece.md` shape, hyphenated keys, matching `review` Element 2 read keys) | Yes | `log-emit.md` lines 36–44 list `title` / `status` (`idea\|planned\|draft\|review\|scheduled\|published\|killed`) / `publish` / `channel` / `race-stage` (`reach\|act\|convert\|engage`) / `pillar` / optional `campaign` / optional `derivative-of` — identical to `calendar-piece.md` lines 1–9. `review/SKILL.md` Element 2 reads `status, publish, channel, race-stage, pillar` — a subset all written. Pin sentence (line 34): *"this calendar-piece shape mirrors that canonical template; any drift is a finding."* No `race_stage`/`derivative_of` written into the piece. | PASS |
| 2 | Log-entry grammar parity (`## YYYY-MM-DD` + `- key: text`, open key set; `probe:`/`engagement:` coined as extensions) | Yes | `log-emit.md` line 49 + lines 51–56 match `log.md`'s `## {YYYY-MM-DD}` + `- key: text` and the documented `published/drafted/note/referral-touch` open set ("add others as they fit"). Pin sentence (line 49): *"This log-entry grammar mirrors `.context/marketing/templates/log.md`; any drift is a finding."* | PASS |
| 3 | Emit-only boundary + closed-month guard (single-writer; no review write/pre-fill, no `completed:`, no cycle/KPI/plan mutation, no cadence) | Yes | `log-emit.md` lines 70–78 enumerate the five prohibitions verbatim-consistent with `log/SKILL.md` Element 3 + Boundaries and `review/SKILL.md` Boundaries. Closed-month guard (line 78): checks `reviews/monthly/{YYYY-MM}.md`, declines the append on non-empty `completed:`, names the file + immutability contract, no workaround to another month. | PASS |
| 4 | AI-structured / human-added split (`engagement:` left for the human) | Yes | `log-emit.md` line 56: `engagement:` is *"not yours to write... Leave it as a shape the human fills in... and never fabricate a verdict here."* Structured records (frontmatter, `published:`/`drafted:`/`probe:`) are agent-generated. | PASS |
| 5 | Coined keys + post-class-inferred-not-fielded (no `post-class:` field; stance carried by `derivative-of` presence + `race-stage`; traced to §5) | Yes | `log-emit.md` line 80: *"Do not add a `post-class:` key to the calendar piece or to the log entry, in any spelling."* Stance carried by `derivative-of` presence + `race-stage`. Traces to research §5 ("Post class is inferred, not fielded... Coin `probe:` and `engagement:`"). | PASS |
| 6 | Cycle-tier legibility (one record, tiers read subsets; check vs live `review` Element 2, not a payload branch) | Yes | `log-emit.md` lines 58–66: *"You do not emit three different payloads for three cycle tiers... a legibility check, not a payload branch"* against the live `review` route Element 2. Tier subsets (weekly heading+bullet / monthly frontmatter / quarterly `engagement:`+`probe:`) match §5 and Element 2. | PASS |
| 7 | Two-spelling reconciliation + `race-stage` set-not-read (underscored working-file READ vs hyphenated marketing-tree SET, not collapsed; `race-stage` set per piece) | Yes | `log-emit.md` lines 82–87 state the split ("deliberate cross-surface split, not a typo... never normalise one into the other") and set-not-read ("there is nothing there to read"). Corroborated: `rg 'race.stage' derivative-generation.md` → **zero hits**. | PASS |
| 8 | Runtime-reverification instruction (re-read live templates + `log`/`review` routes + §5, live file wins) | Yes | `log-emit.md` line 14 (quoted in full in Section 2): *"...the live file wins, and you note the drift in your handoff... re-verifying against the live sources — rather than trusting this template's frozen snapshot..."* The context-loading list (items 5–7) names the marketing templates, the `log`/`review` routes, and §5 as live reads. | PASS |
| 9 | Catalogue registration landed (generator-template shape; H3 subsection AND Template Reference line, in agreement) | Yes | `rg -c '^### .generator/log-emit' composition-diagram.md` → `1` (H3 at line 800, full per-subsection shape); Template Reference line at 1173. Both name `generator/log-emit.md`; agree. | PASS |

All nine contracts PASS under independent re-verification. No contract routes to a Section 1 finding.

### Appendix B — Spec-Level Acceptance Closure

**Acceptance criterion in scope for Phase 6** (from spec.md line 112): *"Log-emit lands a calendar-piece plus dated log entry in the marketing tree in shapes the marketing review pre-fill reads, without accreting."*

**Status: MET at the mechanism level (the only closure available at authoring time).** Phase 6 establishes the *mechanism* — the `log-emit` template, its byte-symmetric emission shapes (Appendix A contracts 1–2), its emit-only/no-accrete boundary (contract 3), its human-owned `engagement:` split (contract 4), and its cycle-tier legibility check against the live `review` route (contract 6). Landing a *real* emission into a *real* active cycle is a later real-content-run activity this praxis-expansion spec does not perform. The structural cross-source parity against the live marketing templates and routes — independently re-verified here — is the strongest evidence available at authoring time, and it confirms the shapes the marketing review pre-fill reads are exactly the shapes the template writes (the `review` route Element 2 read keys are a subset of the calendar-piece keys emitted). The "without accreting" clause is fully established: the emit-only boundary reproduces the marketing single-writer contract and the closed-month guard.

**Assumption Validation Log.** Phase 6 (Log-emit) bears on **none of A1–A5 directly** — log-emit's emit-only boundary is not one of the five tracked assumptions. This phase **closes no AVL row**. Confirmed current state carries forward unchanged:

| Row | Assumption | Status | This phase's bearing |
|-----|-----------|--------|----------------------|
| A1 | Opt-in co-authoring/pause flag is inert by default | Confirmed (cg-1-review) | None — stays Confirmed |
| A2 | Marketing cycle briefing authoritative for the three seams | Confirmed (cg-2-review) | None — stays Confirmed |
| A3 | Facet-differentiated derivatives survive a lighter de-AI pass | Pending | None — stays Pending |
| A4 | Content phase-review adapts cleanly from phase-review.md | Confirmed (cg-4-review) | None — stays Confirmed |
| A5 | Human-judgement stopping condition works as acceptance | Pending | None — stays Pending |

No row is advanced or regressed on the strength of this phase. The spec's Acceptance Criteria require all five AVL rows to reach a terminal status by spec close; A3 and A5 reaching terminal status is a later-phase / full-spec-review concern, not this phase's — no premature disposition is forced here.

**Cross-spec residue check.** No Phase-1 through Phase-5 concept was expected to be superseded by Phase 6 (log-emit is a net-new downstream step, not a replacement). The git-diff scope confirms no edits to the sibling content templates or any earlier-phase deliverable; the change set is purely additive. No live residue.

**Open coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/content-generation/progress .context/praxis/specs/content-generation/tasks` returns only descriptive/template-guidance prose and already-closed references. The sole real note in the spec (session-002 line 83, the A1 reality-test) was closed by cg-1-review — it is not an open marker. **No open coordination note exists for Phase 6 to disposition, route, or re-carry.**

---

## Recommendation: APPROVE

Phase 6 is sound. The single deliverable — the `log-emit` generator template plus its inline catalogue registration — is clean under independent re-verification: all nine load-bearing structural contracts pass, every cross-source parity grep was re-run by this reviewer against the live marketing templates/routes and holds byte-symmetric, both prescribed lessons applied effectively in preventive mode, and the catalogue registration landed inline on both surfaces in the correct generator-template shape with no outstanding registration debt. There are no findings at any severity, no open coordination notes, and no AVL row to advance. The `validations: []` runtime gate is `N/A` by design (markdown/YAML deliverable), and the deferred behavioural landing (a real emission into a real cycle) is correctly a downstream real-content-run activity, not a red gate.

The spec-level acceptance criterion this phase is scoped to establish is MET at the mechanism level — the only closure available at authoring time — with structural cross-source parity as its strongest evidence. Recommend APPROVE.
