# Code Review: marketing-framework - Phase 6: Cycle & Synthesis Routes

## Summary

Phase 6 authored the framework's cycle-and-synthesis tier — the three routes that make the plan-evolution loop operational:

- **mf-6-1 `new-cycle`** (`.frameworks/marketing/routes/new-cycle/SKILL.md`, 273 lines): the cycle writer — horizon ask, cycle-id derivation, skeleton creation, quarterly-`## Decisions` pre-seed via pointer-plus-surface, prior-cycle close. The `init-subject` shape (one decision then a deterministic scaffold), zero phase gates.
- **mf-6-2 `synthesise-plan`** (`.frameworks/marketing/routes/synthesise-plan/SKILL.md`, 243 lines): three gated phases deriving the ~2-page `plan.md` from the active cycle's session artefacts under Transform-Not-Author. Exactly three verbatim gates.
- **mf-6-3 `check`** (`.frameworks/marketing/routes/check/SKILL.md`, 234 lines): lightweight idea-vs-plan evaluation with three plan-relative outcomes and an optional subject-scoped note. Zero phase gates.

The phase holds both polarities of Requirement 11's gate contract (mf-6-2 carries exactly three gates; mf-6-1 and mf-6-3 carry zero) and it is where the producer-consumer Decisions seam mf-5-review's Appendix C left "reasoned, not exercised" gets its first landed consumer. All three deliverables are markdown-only; each task carries `validations: []`.

The deliverables are of high quality. Independent re-verification of every parity surface, every anti-grep, the two-directional gate audit, and all four producer-consumer seams confirms the evaluators' passes without exception. The only Section 1 item is a Low, cosmetic documentation-consistency drift between `routes.md`'s catalogue trigger phrases and two SKILLs' frontmatter (surfaced by mf-6-2's open coordination note, and independently broadened here to `check`). Two live coordination notes require disposition to closure.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/marketing/routes/new-cycle/SKILL.md` | new, 273 lines (commit 587d5e01) | PASS |
| `.frameworks/marketing/routes/synthesise-plan/SKILL.md` | new, 243 lines (commit 31ba87ed) | PASS |
| `.frameworks/marketing/routes/check/SKILL.md` | new, 234 lines (commit ffc58e26) | PASS |

Phase span: `ffc0d917` (task-folder creation) → `ffc58e26` (HEAD). Each task committed exactly its one SKILL file plus task-folder bookkeeping; no source code, no `routes.md` edits, no init/runner/donor edits, no cross-route contamination — confirmed by each evaluator's `git status` and by this review's inspection of the three commits.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Markdown-only deliverables; `validations: []` for all three tasks. |
| Lint | N/A | No lint surface. |
| Tests | N/A | No runtime code. |
| Build | N/A | No build surface. |

Per the mf-2 through mf-5 convention, the phase's verification surface is the independent grep suite re-run in the appendices below (Appendix A schema-parity, Appendix B contract-reconciliation, Appendix C seam walk). All greps were re-run by this review directly against the on-disk deliverables — the evaluator passes were not trusted.

## What's Good

- **The two-directional gate contract holds exactly.** `new-cycle` carries zero gate sentences; `synthesise-plan` carries exactly three (two with "then proceed to Phase N", one standalone close gate); `check` carries zero, with its three case-insensitive hits all inside negation prose. The polarity is clean in both directions (Appendix on Section 1.2).
- **The Decisions seam is exercised and clean.** The line grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` (em-dash included) is byte-identical across the `new-cycle` consumer, the `review` producer (two occurrences), and init File 12 — closing the verdict mf-5-review recorded as "reasoned, not exercised."
- **Pointer-plus-surface pre-seed landed as ratified.** No seed file is written; `situation-input` returns zero hits in all three routes; the durable trail is `seeded-from:` plus the prior cycle's own immutable review files. The `none` edge (no prior cycle, or prior closed with zero filled quarterly reviews) is handled with a shame-free honest note.
- **Transform-Not-Author is load-bearing, not decorative** in `synthesise-plan`: all seven H2 headings survive even when gapped, contradictions surface verbatim, Phase 3 change-requests route back through the sources, and regeneration overwrites with hand-edits named.
- **The not-doing surface is handled honestly.** `check` explicitly acknowledges File 13 carries no dedicated exclusions heading and reads the not-doing content from `## Strategy summary` and `## Channel roles` — never inventing an `## Explicitly not doing` heading. This is the exact compatibility Appendix C item 3 required.
- **The capacity-adversary posture transferred** to the ad-hoc route: `check` requires plain-number arithmetic against the envelope for recurring-cost ideas and states that an outcome without it "is not a grounded outcome."
- **Portability is spotless** across all three routes (zero hits for the full project-identifier set), and every parity surface pins with an explicit "any drift is a finding" sentence.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The gate-contract audit (both directions), the cycle-lifecycle state machine, the Transform-Not-Author audit, the capacity/outcome-grounding audit, and the ratified-design-decision verification (Appendix C item 4) all pass with no departure that survived a task evaluator.

### Medium (M)

None. No AVL row required updating this phase (A1 already Confirmed; A6 accumulates non-closing evidence and correctly remains Pending — see Appendix C). No schema-parity drift, no missing edge case, no pattern inconsistency surfaced.

### Low (L)

**L1 — `routes.md` catalogue trigger phrases drift from two SKILL frontmatter descriptions (`synthesise-plan`, `check`).** `routes.md` was authored in Phase 1 (mf-1-1) with catalogue trigger-phrase lists that the Phase 6 SKILLs' `description` fields do not byte-match:

- `synthesise-plan`: `routes.md` line 51 lists five phrases ("synthesise the plan", "produce the marketing plan", "generate plan.md", "regenerate the plan", "run plan synthesis"); the SKILL frontmatter carries six ("synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan", "produce the marketing plan", "run plan synthesis"). This is the drift mf-6-2's open coordination note recorded.
- `check`: `routes.md` line 57 lists six phrases ("check idea against the plan", "does this fit the plan", "marketing check", "check {idea}", "is this on-strategy", "run a marketing check"); the SKILL frontmatter carries eight ("check this idea", "does this fit the plan", "should I do this", "should I do X", "/marketing check", "check idea against the plan", "is this on-strategy", "run a marketing check"). **This drift was not recorded by any task's coordination note — surfaced independently by this review's re-grep.**
- `new-cycle`: SKILL frontmatter and `routes.md` line 45 are byte-identical (five phrases). No drift.

Failure scenario: none functional. The dispatch skill matches against the SKILL's own frontmatter `description` (the runtime read surface), so both routes dispatch correctly. The impact is documentation-consistency only: a reader consulting `routes.md` sees a different trigger set than the route file states. This is **not** a schema-parity finding — trigger phrases are not among the schema surfaces the spec's parity discipline governs (init templates, runner contract, retrospective/synthesis reads) — which is why it lands at Low. Fix: a review-fix with edit authority over `routes.md` reconciles the two catalogue entries against their SKILL descriptions (or the human elects to accept the drift as intentional NL-variant enrichment and close it by prose). Either way the mf-6-2 coordination-note token is flipped to `(closed: phase-6-review)` at closure. Cited files: `.frameworks/marketing/routes.md:51`, `.frameworks/marketing/routes.md:57`; `synthesise-plan/SKILL.md:3`; `check/SKILL.md:3`.

### Process Observations

#### Common Friction Points

- **Chained-Bash short-circuit on an expected-failure probe — reported by both the mf-6-2 and mf-6-3 evaluators.** Both evaluators' Phase S combined the `ls .context/marketing/` absence probe (correctly returns a non-zero exit, since the directory should not exist during framework development) with subsequent structural checks via `&&`; the expected non-zero exit short-circuited the chain, silently dropping the remaining checks and costing a re-run. Two independent reports across one phase make this a systemic evaluator-prompt shape issue, not a one-off (see Section 3 Recommendation 1).
- **Case-sensitive no-gate grep under-counts against lowercase quoting — mf-6-3 evaluator.** The task-specific evaluator prompt's literal pattern `rg -F 'Wait for user to explicitly approve moving forward'` (capital W) returned zero hits against a SKILL that quotes the phrase in lowercase inside negation prose, forcing a case-insensitive re-run to surface the true 3-hits-all-negation result. The base template's Negation-Prose Disambiguation already recommends case-insensitive matching for the positive half of the two-pattern check; the task-specific prompt did not inherit it (see Section 3 Recommendation 2).

#### Effective Patterns

- **Live-file-over-handoff reads.** Every generator read the landed canonical SKILLs directly (init File 7/8/12/13, `review` Element 4, the runner grammar) rather than trusting predecessor handoff summaries — exactly the discipline that keeps a first-consumer phase's parity honest. mf-6-1's generator explicitly noted reading `review/SKILL.md`'s actual prose for the Decisions producer rather than a paraphrase.
- **Batched post-authoring re-grep before handoff.** All three generators ran the full anti-grep/parity sweep as one batched Bash block before writing the Acceptance Reasoning table, catching issues pre-handoff (mf-6-3's self-caught literal-negation trap is the standout — the generator ran the confirmatory grep, saw the forbidden words present inside negation prose, and rewrote before handoff).
- **Fast-path targeted-fix iteration.** mf-6-1's iteration-2 evaluator correctly applied the fast-path: the fix was a handoff-table completeness gap with no deliverable change, so it verified the named row plus a portability/pattern-parity sanity backstop rather than re-running the full phase sequence.

#### Prompt Improvement Recommendations

Both friction points above are task-specific-prompt/template issues, not deliverable defects. They are carried to Section 3 as Recommendations 1 and 2. The mf-6-3 literal-negation gotcha (the phase's second live coordination note) is carried as Recommendation 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **mf-6-1 — prescribed `cross-source-schema-parity` (weight 5).** Applied in its producer-consumer sub-shape (bcf-6-3 codification). The code evidence confirms the self-report: the Decisions grammar is quoted verbatim (byte-identical three-way match confirmed independently — Appendix C item 1), the cycle.yaml schema is pinned against init File 7 with its own "any drift is a finding" sentence, and the underscored-variant anti-greps (`seeded_from`, `double_down`, `grace_days`) plus the `situation-input` anti-grep all return zero hits (re-verified). Genuinely effective — the lesson's mandate that every cross-source restatement is pinned and re-greppable is met on every surface.
- **mf-6-2 — prescribed `cross-source-schema-parity` (weight 5).** Applied as the target-schema-parity sub-shape (bcf-6-1). Confirmed: the seven H2 section names are byte-exact and in File 13 order (each occurs exactly twice — Element 1 enumeration + derivation-map row), the frontmatter keys pin against File 13, the runner grammar is cited as A1-Confirmed rather than re-derived, and the brand-bundle-residue anti-grep (`voice.yaml`/`tokens.json`/`rules.json`/`llms.txt`/`theme.json`/`DTCG`/`Zeroheight`) returns zero hits (re-verified). Effective.
- **mf-6-3 — no prescribed lessons (`lessons: []`).** The schema-parity discipline was applied as standing practice at the anchor points (note path, plan section names, capacity keys, refusal shape) — confirmed independently. The empty `lessons` array is correct for a near-verbatim donor adaptation with pre-pinned decisions; no lesson was violated.

No discrepancies: no lesson claimed-but-contradicted, no non-prescribed lesson violated, no prescribed lesson unmentioned in a session.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced no novel reusable pattern not already captured. The producer-consumer schema-parity sub-shape (bcf-6-3) is already codified in `cross-source-schema-parity`; this phase is a clean second exercise of it, not a new pattern.
- **No weight adjustments.** `cross-source-schema-parity` (weight 5) is already at ceiling and demonstrably effective across mf-6-1 and mf-6-2; no change warranted.
- **No deprecations or merges.** All prescribed lessons remain live and were applied without friction.
- One candidate is deliberately *not* raised as a lesson: the literal-negation anti-grep gotcha (mf-6-3) is a template/authoring-guidance issue with a mechanical fix, not a durable strategic lesson — it belongs in Section 3, not the lessons corpus.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **mf-6-1 (`generator/skill-implementation.md`, non-phase-gated branch; `init-subject` spine donor).** Prompt effectiveness: high. The generator produced exactly the intended one-decision-then-mechanics shape; the sole iterate was a handoff-completeness gap (a missing Acceptance Reasoning row for the deliberate absence of a "no active cycle" gate), not a deliverable defect. The prompt's pre-pinning of six design decisions (pre-seed mechanism, `seeded-from` semantics, seed-cycle selection, gate set, early-close, skeleton inventory) worked — the generator relitigated none of them. Validations accuracy: the evaluator's Phase A completeness check correctly caught the missing enumerated row; validations were neither too strict nor too loose.
- **mf-6-2 (`generator/session-skill.md`, bcf-6-1 synthesis branch; `synthesise-system` donor).** Prompt effectiveness: high, clean pass on iteration 1. The three named donor departures (five refusal branches, single-file overwrite, plan-evolution boundary) landed exactly. The one imperfection was a handoff-wording imprecision (the generator called its trigger-phrase set "the union of both sets" when it is not literally the union) — the evaluator correctly flagged it as non-blocking; the deliverable is correct against the authoritative Step 2 directive.
- **mf-6-3 (`generator/skill-implementation.md`, lightweight ad-hoc branch; brand `check` donor; `documentation/standard.md`).** Prompt effectiveness: high, clean pass on iteration 1. The two pre-pinned decisions (verdict-vocabulary rename, plan-absent degradation) landed as ratified. The `documentation/standard.md` choice (the phase's only standard-variant) was appropriate for a near-verbatim donor adaptation. The task-creation handoff's own concern (whether the not-doing list is reliably derivable from `## Strategy summary`/`## Channel roles`) was correctly deferred to Phase 8 rather than forced into this route.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-6-1 | `generator/skill-implementation.md` (non-gated) + `evaluator/prompt-markdown-only.md` (S/P/Po/A/Q) + `documentation/deviation.md` | Non-gated branch; `init-subject` spine donor; producer-consumer parity sub-shape | None structural — spine mirrors `init-subject` with route-specific mechanics inserted |
| mf-6-2 | `generator/session-skill.md` (bcf-6-1) + `evaluator/prompt-markdown-only.md` (S/P/Po/A/Q) + `documentation/deviation.md` | Donor bundle compressed to single-file; five refusal branches vs donor's three | None structural — donor spine end-to-end with three named departures |
| mf-6-3 | `generator/skill-implementation.md` (ad-hoc) + `evaluator/prompt-markdown-only.md` (S/P/Po/A/Q) + `documentation/standard.md` | Standard doc variant (only one in phase); donor spine + two marketing-native H2 insertions | None structural — coherent superset of donor spine |

Manifests were inferred from the task-creation handoffs (the frozen `tasks/{id}/manifest.yaml` files were not separately present in the handoff tree; the task-creation results carry the base-pipeline and customisation record).

### Pattern Observations

- **Customisation candidates:** None rising to a template-modification threshold. The three routes used three different generator branches appropriately; no single template needed the same customisation across 2+ tasks.
- **Context removal candidates:** None. Every named canonical source (init Files, `review` Element 4, runner grammar, donor SKILLs) was read and used by its generator.
- **Optional step candidates:** None — no pipeline step was skipped across 2+ tasks.
- **Handoff format candidates:** The Acceptance Reasoning table format worked well; mf-6-1's iterate shows the evaluator correctly treats it as an audited artefact requiring a row per enumerated element (including negative-space items). No format revision needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and the task-specific evaluator prompt authoring guidance)
- **Change**: In the Phase S structural-verification guidance, instruct that an expected-failure probe (e.g. `ls .context/marketing/` expected to return a non-zero exit because the directory must not exist during framework development) be composed as a standalone Bash command, NOT chained with `&&` ahead of subsequent checks. Add a one-line note that `&&`-chaining a correctly-failing probe short-circuits and silently swallows the remaining checks in the same call.
- **Evidence**: The mf-6-2 evaluator (`process-reflection-evaluator.md`, tool_friction count 1) and the mf-6-3 evaluator (`process-reflection-evaluator.md`, second tool_friction) independently hit this in the same phase, each costing a re-run.
- **Rationale**: Two independent reports in one phase indicate a systemic prompt-shape issue; the fix is mechanical and eliminates a recurring wasted turn.

**Recommendation 2** (priority: medium)
- **Template**: task-specific evaluator prompt authoring (the no-gate two-pattern check), reinforcing `.context/praxis/templates/evaluator/prompt-markdown-only.md`'s Negation-Prose Disambiguation guidance
- **Change**: Mandate that the no-gate check's literal-pattern grep use `-i` (or match the deliverable's actual lowercase quoting convention). The base template already recommends case-insensitive matching for the positive half of the two-pattern check; propagate that requirement into the task-specific prompt's literal pattern.
- **Evidence**: The mf-6-3 evaluator's case-sensitive `rg -F 'Wait for user...'` (capital W) returned zero hits against a SKILL that quotes the phrase in lowercase, forcing a case-insensitive re-run (`process-reflection-evaluator.md`, first tool_friction + suggestion).
- **Rationale**: The gate phrase is quoted verbatim inside negation prose exactly as the SKILL author chose to case it; a case-sensitive literal pattern will under-count on any deliverable that lowercases the quote, producing a false "zero gates" reading that masks the real reconciliation.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md` (and `session-skill.md`), plus the evaluator anti-grep guidance
- **Change**: Add a heads-up: when a route's Boundaries/What-This-Route-Does-NOT-Do section must assert a zero-hit anti-grep target by name (donor vocabulary, forbidden identifiers), describe the target indirectly ("the donor's original verdict vocabulary") rather than quoting the forbidden words verbatim inside the negation sentence — writing the literal word to say it is absent trips the same `rg -F` anti-grep the sentence is trying to satisfy.
- **Evidence**: mf-6-3's generator self-caught this via a pre-handoff confirmatory grep and rewrote Element 1 and the NOT-Do section, costing a two-edit correction cycle (`generator-result-1.md` Deviations; `process-reflection-generator.md` suggestion; the open coordination note in session-023).
- **Rationale**: The trap recurs for any future marketing or brand route asserting a donor-vocabulary rename by name; a prompt-level heads-up saves the correction cycle. This is the disposition path for the mf-6-3 coordination note (see below).

---

## Phase 6-Specific Analyses

### Appendix A — Schema-Parity Audit (cycle-tier re-run)

Every surface re-verified independently against the canonical sources; evaluator passes not trusted. All greps run against the on-disk deliverables.

| Surface | Command (abbrev.) | Verdict |
|---|---|---|
| `new-cycle` cycle.yaml full key set vs init File 7 | `rg -F -c` per key over `new-cycle/SKILL.md` | PASS — `cycle-id`, `horizon-months`, `start-date`, `end-date`, `status: active`, `capacity:`, `hours-per-week`, `budget-per-month`, `notes`, `cadences:`, `seeded-from` all present |
| cadence defaults `grace-days: 3`/`7`/`14` | `rg -F -c 'grace-days: 3'` etc. | PASS — 3 (2 hits: block + prose recap), 7 (1), 14 (1); byte-identical to File 7 |
| `capacity:` sub-keys present with empty values | read | PASS — keys present, values empty per File 7 framing (capacity workshop fills them) |
| kpis.yaml empty-register stub vs File 8 | read | PASS — File 8 header comment + `kpis: []` (File 8's illustrative entry correctly NOT copied) |
| cycle-id grammar vs File 7 comment AND routes.md | read | PASS — File 7 expanded form (`{YYYY}-h1 \| {YYYY}-h2 ... {YYYY}`) byte-matched at SKILL line 178; routes.md's collapsed `{YYYY}-{h1\|h2}` is the ratified semantically-equivalent form (mf-6-1 task-creation reconciliation), not a drift |
| `synthesise-plan` frontmatter keys (`cycle-id`, `generated`, `source: synthesise-plan`) | read Element 1 | PASS — all three named in Element 1's first sentence, matching File 13 |
| `synthesise-plan` seven H2 names IN ORDER vs File 13 | `rg -F -c` per name | PASS — each occurs exactly 2× (Element 1 enum + derivation map); order Objectives → Strategy summary → Channel roles → Quarterly themes → Campaign calendar → Capacity allocation → Review schedule matches File 13 lines 762–791 |
| `check` note path `check/{date}-{slug}.md` vs spec Data Models + init-subject | `rg -F` | PASS — matches spec.md line 145 (`# subject-scoped, cycle-agnostic`) and the init-subject `check/` scaffold |
| `check` plan-section reads (`## Channel roles`, `## Capacity allocation`) vs landed `synthesise-plan` | `rg -F` | PASS — byte-match the synthesise-plan Element 1 names |
| `status: active`/`status: closed` vocabulary + `completed:` discriminator | read | PASS — vocabulary consistent with Files 7/11/12; `new-cycle` filters filled quarterly reviews on non-empty `completed:` |
| Pin sentences present per surface | `rg -F 'any drift is a finding'` | PASS — present in all three routes at each restated surface |

**Anti-greps (0 hits each, verified):**

| Anti-grep | new-cycle | synthesise-plan | check |
|---|---|---|---|
| underscored variants (`seeded_from`, `double_down`, `grace_days`, `cycle_id`, `race_stage`, `provenance_citations`, `hours_per_week`, `kpi_id`, `horizon_months`) | 0 | 0 | 0 |
| `.context/brand`, `logic-treatment` | 0 | 0 | 0 |
| check-donor verdict vocab (`Aligned`/`Adjustable`/`Misaligned`, `-w`) | 0 | 0 | 0 |
| synthesise-system bundle names (`voice.yaml`/`tokens.json`/`rules.json`/`llms.txt`/`theme.json`/`DTCG`/`Zeroheight`) | 0 | 0 | 0 |
| `situation-input` (ratified no-seed-file decision) | 0 | 0 | 0 |
| portability set (`sek`/`section-editor-kit`/`wp-component-editor`/`tom-hopkins`/`wce`/`npm run`/`make up`/`make ps`/`docker`/`wp-admin`) | 0 | 0 | 0 |

**Appendix A verdict: PASS on every surface.** No schema drift, no donor residue, no portability leak, no underscored variant. mf-6-3 — the closest donor adaptation and the likeliest leak site — is clean on the brand verdict vocabulary.

### Appendix B — Contract-Reconciliation Audit

**Acceptance Criterion 7 (`new-cycle`)**

| Clause | SKILL location | Verdict |
|---|---|---|
| derives the cycle-id from horizon + start date | The Horizon Exchange derivation table (lines 140–146) | MET — 12mo→`{YYYY}`, 6mo Jan–Jun→`{YYYY}-h1`, 6mo Jul–Dec→`{YYYY}-h2`; half-selection by start month |
| enforces at-most-one-active-cycle | Lifecycle Role invariant + Gate 4 (≥2 active refuses) + Gate 5 (collision) + atomic commit boundary (Commit Discipline) | MET — invariant holds at the commit boundary; the skeleton-plus-close is one atomic commit |
| pre-seeds situation input from closing cycle's quarterly reviews when a prior cycle exists | Rollover and Pre-Seed (lines 148–162) | MET — reads filled (`completed:` non-empty) quarterly `## Decisions`, surfaces verbatim grouped by period, records `seeded-from` |

**Acceptance Criterion 8 (`synthesise-plan`)**

| Clause | SKILL location | Verdict |
|---|---|---|
| regenerates plan.md (~2 pages) | Phase 2 opening ("roughly two pages"); Element 2 | MET |
| walkable provenance | Element 3 (filename-level, reader can open the cited session) | MET |
| no hand-authored content beyond what sessions carry | Element 5 (Transform-Not-Author); Phase 3 change-request routing | MET — missing source → named gap + filling workshop; never invented content |

**Requirement 8 (`check`; no AC names it directly — the requirement is the contract)**

| Clause | SKILL location | Verdict |
|---|---|---|
| evaluates against channel roles, pillars, capacity, explicitly-not-doing | Context Loading step 9; Three-Outcome Assessment | MET — reads `## Channel roles`/`## Capacity allocation`; not-doing from `## Strategy summary`/`## Channel roles` |
| short conversation | ≤10 exchanges, no gates (stated at lines 19, 132) | MET |
| optional note artefact, committed when produced | Element 2 (offered once) + Element 3 (conditional commit) | MET — no note → no commit |

**Refusal-branch inventory (reason / recovery-command / no-write contract per branch):**

- `new-cycle` — five gates, all closing "No cycle was created." Gate 1 (foundation absent, recovery `/discovery ...`), Gate 2 (marketing tree absent, `/marketing init`), Gate 3 (subject not bootstrapped, `/marketing init-subject`), Gate 4 (corrupted ≥2-active state, hand-resolution — deliberately leaves the pick to the user), Gate 5 (cycle-id collision, evaluated post-derivation, hand-delete or rename). Each names recovery, writes nothing. There is deliberately NO "no active cycle" gate — the normal cycle-one / post-close rollover path. VERIFIED.
- `synthesise-plan` — five branches, all closing "No plan file was written." Branches 1–4 mirror the resource layers (foundation/tree/subject/no-active-cycle); Branch 5 is the zero-sessions threshold (any single session proceeds; thin coverage becomes named gaps, not a refusal). Each names recovery, writes nothing. VERIFIED.
- `check` — four branches, all closing "No check was run." Branches 1–4 are the four resource layers (foundation/tree/subject/no-active-cycle). Plan-absence is deliberately NOT a refusal — it is the Plan-Absent Degradation section (provisional-against-sources, or an honest no-verdict close when neither plan nor sessions exist). VERIFIED.

**Commit disciplines:**

- `new-cycle` — one atomic commit staging skeleton files + (on close) the flipped prior `cycle.yaml`; never `git add .`/`-A`; the one-active invariant holds at the commit boundary. VERIFIED.
- `synthesise-plan` — Element 4: stage only `cycles/{cycle-id}/plan.md`. VERIFIED.
- `check` — Element 3: conditional; note file only; no note → no commit. VERIFIED.

**Appendix B verdict: all three contracts satisfied clause-by-clause; all thirteen refusal branches and all three commit disciplines verified.**

### Appendix C — Producer-Consumer Seam Walk (the exercised seam)

**1. review → new-cycle (Decisions seam — NOW EXERCISED).** Three-way byte-check of `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` (em-dash included), run with `rg -F --`:
- `new-cycle/SKILL.md:152` — present verbatim.
- `review/SKILL.md:158` and `:190` — present verbatim (both producer restatements).
- `init/SKILL.md:738` (File 12) — present verbatim.

All four occurrences byte-identical. Consumer logic walk: `new-cycle` (a) selects the seed cycle (active if one exists, else most-recent prior by cycle-id ordering); (b) filters to filled quarterly reviews via non-empty `completed:` (Context Loading step 6); (c) parses the `## Decisions` section's lines under the exact grammar the producer writes; (d) surfaces them grouped by quarterly period, each period named as its provenance. Every step names a surface the producer actually writes (the `## Decisions` heading, the line grammar, the `completed:` frontmatter key) and nothing it does not — no assumed ordering, no extra fields, and the consumer correctly reads only quarterly Decisions (the `review` route emits `## Decisions` on the quarterly tier only; the monthly tier has none). **Seam (Decisions): exercised — clean.** This closes the verdict mf-5-review's Appendix C recorded as "reasoned, not exercised."

**2. runner → synthesise-plan (sessions grammar seam).** The runner (`marketing-framework/SKILL.md`) defines `{framework-id}[--{instance-id}]-v{n}.md` with the double-hyphen separator and end-anchored `-v{n}.md` suffix (line 225), and the per-instance re-entry glob (lines 44, 207). `synthesise-plan` step 6 restates the grammar byte-identically and cites A1 (Confirmed) rather than re-deriving or re-testing it; it applies latest-version-per-key with per-instance retention for the two repeatables. The consumer does not vary or re-derive the grammar. **Seam (sessions grammar): clean.**

**3. synthesise-plan → check (plan surface seam).** `check` reads `## Channel roles` and `## Capacity allocation` byte-for-byte as `synthesise-plan`'s Plan Schema defines them. The not-doing surface is handled honestly: `check` explicitly states File 13 carries no dedicated exclusions heading and reads the not-doing content from `## Strategy summary` and `## Channel roles` (derived content), refusing to invent an `## Explicitly not doing` heading (Context Loading step 9; NOT-Do line 230). This is compatible with where the plan actually carries the content — no incompatibility, so no spec-level surface is triggered. **Seam (plan surface): clean.**

**4. Ratified-design-decision verification.**
- (a) **pointer-plus-surface pre-seed** — no seed file; `seeded-from:` + in-conversation surfacing only; `situation-input` at zero hits (verified). LANDED AS RATIFIED.
- (b) **sessions-required / syntheses-enrichment posture** — Branch 5 gates on zero sessions only; syntheses are read when present but never gate (Context Loading step 7). Zero-sessions refuses; absent syntheses degrade to enrichment, not refusal. LANDED AS RATIFIED.
- (c) **verdict-vocabulary rename** — three plan-relative outcomes ("fits the plan"/"fits with adjustment"/"outside the plan") present and named verbatim; brand vocabulary (`Aligned`/`Adjustable`/`Misaligned`) at zero hits (verified). LANDED AS RATIFIED.

No departure survived a task evaluator; no Section 1 High finding results.

**Seam-by-seam verdict:** Decisions seam — exercised, clean. Sessions-grammar seam — clean. Plan-surface seam — clean. Ratified decisions — all three landed as ratified.

**A6 observations (non-binding, evidence-only).** The phase landed the cycle-scoped writer (`new-cycle`), the first cycle-scoped synthesis consumer (`synthesise-plan`), and the deliberately cycle-agnostic `check` notes (subject-scoped at `subjects/{subject-id}/check/`, outside the cycle subtree). The granularity cut held cleanly across all three: `new-cycle` writes only under the new cycle's own directory (plus the single prior-cycle status flip); `synthesise-plan`'s read/write scope is bounded to `cycles/{cycle-id}/*`; `check` notes deliberately sit outside the cycle subtree so a declined idea outlives the cycle that declined it. This is the strongest structural evidence yet for A6, but authoring the writers is not the same as exercising the cut under a real rollover — the closing instrument remains Phase 8 scenario (e) plus SEK's first cycle, exactly as the mf-6-1/mf-6-2/mf-6-3 documentation handoffs recorded ("no row closes"). **No AVL disposition is recommended; A6 remains Pending. No row is recommended to move.** A1 (already Confirmed) is consumed unremarkably by both `synthesise-plan` (grammar citation) and, transitively, `new-cycle`; its stability is confirmed, not re-opened.

### Coordination-Note Sweep Disposition

The `rg -n 'COORDINATION-NOTE \(open\)' progress tasks` sweep found two live open notes (all other hits are template/prompt/mechanism-description prose, or the already-closed mf-5-1 note reading `(closed: phase-5-review)`):

1. **mf-6-2 — `routes.md` trigger-phrase drift** (`progress/session-022.md:54`, mirrored in `tasks/mf-6-2/handoffs/documentation-result-1.md:70`). **Disposition (b) — routed as Section 1 finding L1.** The drift is real, unresolved, and fixable; `routes.md` was correctly out of mf-6-2's edit boundary (Phase-1 surface). This review independently broadened it to `check`, which drifts identically but was not recorded. The landing review-fix flips both mirror tokens to `(closed: phase-6-review)`.
2. **mf-6-3 — literal-negation anti-grep gotcha** (`progress/session-023.md:23`, mirrored in `tasks/mf-6-3/handoffs/documentation-result-1.md:32`). **Disposition (a) — resolved-in-phase, closed with no code change.** This is not a cross-file drift: the deliverable is clean (the forbidden words return zero hits, re-verified in Appendix A), because the generator caught and rewrote it pre-handoff. The note's underlying concern is authoring guidance, carried to Section 3 Recommendation 3. The landing review-fix flips both mirror tokens to `(closed: phase-6-review)` as a no-code-change closure.

Neither note is silently carried past this review; both are dispositioned to closure. (Token flips are left to the review-fix that this recommendation triggers, per the established Phase-5 arc — this review does not pre-apply source-session edits.)

---

## Recommendation: REQUEST_CHANGES

The three deliverables are of high quality and pass every load-bearing audit independently re-run in the appendices: the two-directional gate contract (0/3/0), the exercised Decisions seam (byte-clean three-way), all four producer-consumer seams, the full schema-parity and portability sweep, and all three ratified design decisions. There are no Critical, High, or Medium findings, and no AVL row needs to move.

The recommendation is **REQUEST_CHANGES** solely to honour the coordination-note register's closure discipline: two live open notes must be dispositioned, and the honest disposition for the mf-6-2 note is (b) route-as-finding, which pairs with a trivial review-fix that (1) reconciles `routes.md`'s `synthesise-plan` and `check` catalogue trigger phrases against their SKILL descriptions (L1), and (2) flips both notes' mirror tokens to `(closed: phase-6-review)` (the mf-6-3 token as a no-code-change closure). This is a hair's-breadth from APPROVE: the only actionable code change is a cosmetic documentation reconciliation in a Phase-1 file, and the human-decision step may reasonably elect APPROVE instead — accepting the trigger-phrase drift as intentional NL-variant enrichment and closing both notes by prose. No deliverable content requires change.
