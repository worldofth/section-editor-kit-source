# Code Review: marketing-framework - Phase 1: Foundations & init

## Summary

Phase 1 lays the marketing framework's foundational surface across four tasks and five deliverable groups, all markdown/YAML:

- **mf-1-1** — the `/marketing` dispatch skill (`.claude/skills/marketing/SKILL.md`), the 11-route catalogue (`.frameworks/marketing/routes.md`), the framework docs (`.frameworks/marketing/docs/README.md`), the communication-style reference (byte-identical brand copy), and the `.frameworks/README.md` registry edit adding `### marketing` plus backfilling the missing `### brand` entry.
- **mf-1-2** — six category guidance files encoding the SOSTAC×RACE spine, the Tactics three-way boundary rules, the Action-stage-is-homeless note, and the conversion-hub / content-cluster terminology discipline.
- **mf-1-3** (opus, deviation session) — the `init` route SKILL (934 lines): the canonical-schema authorship point for the whole spec. Fourteen inline `### File N of 14` scaffold blocks realise every Data Models schema exactly once, plus three recursive copy operations and a four-step anatomy (idempotence check → create dirs → write scaffolds+copy → verify).
- **mf-1-4** — the `init-subject` route SKILL (179 lines): three ordered gates (project-not-initialised → discovery-foundation-absent HARD gate → idempotence) and the two-directory subject skeleton. Gate 2 is authored as the canonical per-subject foundation refusal every later subject-scoped route copies verbatim.

The phase's contract surface is Requirements 1 and 11 and Acceptance Criteria 1–2, plus the canonical schemas Phases 2–7 parity-audit against. The work is unusually clean: every parity, portability, and structural grep prescribed for this review passes on independent re-run (Appendix A), the seeded registry ids are plausible and correctly anchored (Appendix B), and the authored prose satisfies its requirement contracts. One Medium finding is a forward-routed id-scope sharpening for mf-3-1 (not a Phase-1 blocker); the remaining findings are cosmetic.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/marketing/SKILL.md` | new (36 lines) | PASS — thin deterministic dispatch; zero route-specific logic |
| `.frameworks/marketing/routes.md` | new (68 lines) | PASS — 11 routes, 7 groups, spec-faithful descriptions |
| `.frameworks/marketing/docs/README.md` | new (41 lines) | PASS — SOSTAC×RACE narrative, cyclical-by-design framing |
| `.frameworks/marketing/references/communication-style.md` | new (brand copy) | PASS — byte-identity confirmed by evaluator diff |
| `.frameworks/README.md` | +12 (additive) | PASS — `### brand` backfill + `### marketing`, order praxis→discovery→brand→marketing |
| `.frameworks/marketing/templates/categories/*.md` (6) | new | PASS — spine placement, boundary rules, terminology reservation all present |
| `.frameworks/marketing/routes/init/SKILL.md` | new (934 lines) | PASS — 14 File blocks, full schema parity, idempotence-only refusal |
| `.frameworks/marketing/routes/init-subject/SKILL.md` | new (179 lines) | PASS — three gates in order, canonical hard-gate refusal, minimal skeleton |

## Validation Results

Per the plan's uniform Evaluator Selection decision (2026-07-20), every task in this spec carries `validations: []` — the phase touches zero source code, so the product's npm/PHP suite exercises surfaces this phase never touched. The load-bearing mechanical verification is the parity-and-portability re-run in Appendix A.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | N/A — markdown-only phase (validations [] per plan) |
| Lint | N/A | N/A — markdown-only phase (validations [] per plan) |
| Tests | N/A | N/A — markdown-only phase (validations [] per plan) |
| Build | N/A | N/A — markdown-only phase (validations [] per plan) |
| Parity + portability re-run | PASS | See Appendix A — all identifier greps present in fixed order; all anti-finding greps zero; portability sweep zero across `.frameworks/marketing/` |

## What's Good

- **Schema parity is effectively perfect.** Independent re-run of every parity grep the review prescribes matches the spec's Data Models section exactly — six appendix keys in fixed order, the three-prefix provenance vocabulary in both the framework-detail `## Consumes` template and the session appendix, cycle.yaml grace values 3/7/14, the 4-stage RACE enum, the 7-value calendar status enum, `## Decisions` quarterly-only, `total_frameworks: 17`, and exactly two registry entries flagged `repeatable: true` at counts 5/4/1/4/1/2. The `cross-source-schema-parity` (w5) discipline demonstrably did its job at the N=1 source.
- **Portability is airtight.** Zero hits across the entire `.frameworks/marketing/` tree for every authoring-project identifier and every project-tooling string. The framework tree copies to another project unchanged, exactly as the spec requires.
- **The idempotence-only / hard-gate partition is correctly located.** `init` carries no foundation gate and explains why (line 16: coupling a once-per-project scaffold to one subject's foundation would be wrong); `init-subject` authors the canonical per-subject refusal (Gate 2) and names every later route that copies it. The two SKILLs agree on the exact 9-route subject-scoped list, with `review-questions` and `init` correctly excluded as subject-agnostic.
- **Cross-deliverable coherence holds under audit.** Route ids in routes.md, the init SKILL's cross-route prose, and the README registry all agree; category ids in the File 1 registry byte-match mf-1-2's six on-disk category files that Copy 1 seeds; the conversion-hub / content-cluster terminology is reserved to exactly one category file each with explicit "never used interchangeably" discipline.
- **The generator's own pre-publish anti-greps meant the evaluator corroborated rather than discovered** — a healthy signal that the parity discipline is internalised, not bolted on.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `editorial-calendar` (content-system 4th framework) is described as a schema restatement rather than a workshop; risk of overlap with `production-workflow`.** `.frameworks/marketing/routes/init/SKILL.md:249-255` seeds the fourth content-system framework with summary "The piece-level calendar frontmatter contract (status, publish, channel, race-stage, pillar, optional campaign / derivative-of)", and mf-1-2's `content-system.md:5` mirrors this as "the editorial calendar's piece-level frontmatter contract." But that frontmatter contract is a **framework-level fixed schema** already authored canonically in File 9 (`calendar-piece.md`) — a subject-facing workshop does not re-establish it. As written, the 4th content-system slot risks being a thin schema-restatement, and its "sustainable production cadence" territory overlaps `production-workflow` (the 3rd slot). This is not wrong enough to block Phase 1 — the framework *ids* other than channel-plan/campaign-plan are an explicit Phase-1 proposal, and mf-3-1 holds the backport contract as authoritative for content-system id selection (File 1 maintenance note, lines 120-127). **Route forward, not a Phase-1 fix:** mf-3-1 should sharpen this framework's scope to a genuine subject-facing workshop (e.g., the subject's publishing cadence and calendar operating conventions — which pillars/channels populate the calendar and at what rhythm) distinct from `production-workflow`, and backport any rename to File 1. Failure scenario if left unaddressed: mf-3-1 authors a `editorial-calendar.md` definition whose Coverage map and Facilitator notes duplicate the calendar-piece template and/or production-workflow, producing a workshop with no distinct facilitation value.

### Low (L)

**L1 — Loose route grouping in the init SKILL's Lifecycle Role prose.** `.frameworks/marketing/routes/init/SKILL.md:10` labels `new-cycle`, `synthesise-plan`, and `check` collectively as "the living-document routes," but routes.md's canonical grouping places them under Cycle, Synthesis, and Ad-hoc respectively (only `log` and `review` are Living Documents). Cosmetic prose imprecision — the sentence's point (these routes need a scaffolded tree to read/write) is correct; only the collective label drifts from the catalogue's taxonomy. Failure scenario: a reader trusting this sentence mis-files `check` as a living-document route; low impact since routes.md is authoritative and one read away.

**L2 — `conversion-hub` as a standalone strategy framework borders on a term rather than a workshop.** `.frameworks/marketing/routes/init/SKILL.md:191-197` seeds `conversion-hub` as one of the four strategy frameworks. The spec's Architecture Overview treats "conversion hub" primarily as a *terminology discipline* (the website's role, Category 2), and mf-1-2's `strategy.md:7` reserves the term rather than describing a workshop. Whether the website's role warrants a full framework slot vs folding into `positioning` is a legitimate authoring question for mf-2-1 (authoritative for strategy ids). Defensible as-is — flagged only so mf-2-1 confirms the slot is a genuine workshop with its own coverage lenses, not a vocabulary placeholder. Lower confidence than M1; recorded for the id-owner's attention.

### Process Observations

#### Common Friction Points

Only one friction point surfaced across all four tasks' generator/evaluator reflections, and it is a template-prompt issue rather than a deliverable defect:

- **Grep-scope ambiguity on the registry `repeatable:` sub-check (mf-1-3, both generator and evaluator).** The evaluator prompt's literal instruction "`repeatable: true` appears exactly 2 times (`rg -c`)" returns **4** when run unscoped against the full SKILL — 2 real registry entries (lines 220, 262) plus 2 legitimate prose restatements (File 1's own YAML comment at line 111, and the Step 4 verification table at line 860). The evaluator had to re-scope to File 1's fenced block and cross-reference an independent `- id:` count to confirm the entry-level fact. Both the generator and evaluator process reflections independently flagged this with the same concrete fix. Confirmed reproducible on my own re-run (Appendix A). This routes to Section 3, Recommendation 1.

#### Effective Patterns

- **Batched parallel context reads at session start** across all four tasks — every generator reflection reports "no re-reads needed." The task prompts' explicit batch-these-reads instruction paid off.
- **Pre-publish anti-grep discipline** (mf-1-3): the generator ran the evaluator's expected zero-hit greps before handing off, so the evaluator's independent Phase E enumeration corroborated rather than discovered — zero contradictions across the generator→evaluator boundary.
- **Predecessor runtime-reads were load-bearing and honoured** — mf-1-3 read mf-1-1's and mf-1-2's *actual* on-disk output (route ids, category ids) rather than the plan's description; mf-1-4 read mf-1-3's handoff to confirm the no-git-commands posture and no-sentinel-file convention.

#### Prompt Improvement Recommendations

- The registry-count grep-scope ambiguity (above) has a documented fix in both mf-1-3 reflections: specify entry-scoped counts in the evaluator template. See Section 3, Recommendation 1.
- The nested-fence bookkeeping burden in large inline-template SKILLs (mf-1-3 generator) has a concrete prompt fix: name which inline files carry inner code fences up front. See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

All five prescribed lessons across the four tasks are confirmed by code evidence, not merely self-reported:

- **`deterministic-dispatch-vs-dynamic-execution`** (mf-1-1) — CONFIRMED. The dispatch skill (`.claude/skills/marketing/SKILL.md`) carries zero route-specific logic; its three sections only resolve paths, check existence, read files, and relay args verbatim. No route name appears except in the generic resolution pattern. Effective.
- **`three-layered-portability-discipline`** (all four tasks) — CONFIRMED. Independent portability sweep across `.frameworks/marketing/` returns zero hits for every authoring-project identifier and tooling string (Appendix A). Layer 2 (brand donor as canonical placeholder source) is visible in the byte-identical communication-style copy and the donor-shaped category files. Effective across the phase.
- **`cross-source-schema-parity`** (mf-1-3) — CONFIRMED and the phase's most load-bearing prescription. Every parity grep matches the spec exactly; all 15 underscored/replaced-key anti-finding greps return zero (Appendix A). This is the N=1 source Phases 2–7 audit against, and it is clean. Effective.
- **`two-pass-acceptance-audit`** (mf-1-3) — CONFIRMED. The generator authored one Acceptance Reasoning sub-block per inline file; the evaluator's Phase A independently re-verified each against the File blocks with zero contradictions. Effective.
- **`handoff-runtime-read`** (mf-1-4) — CONFIRMED. The generator read mf-1-3's generator-result at runtime to confirm the commit posture and empty-dir convention, both cited in the init-subject output's Boundaries section. Effective.

No discrepancies: no lesson was claimed-but-contradicted, no prescribed lesson went unmentioned, no non-prescribed lesson was clearly violated.

### Suggested Actions

- **No new lessons recommended.** The one recurring friction (registry grep-scope ambiguity) is a template-prompt defect, addressed in Section 3, not a knowledge gap that a lesson would prevent. The nested-fence bookkeeping burden is likewise a prompt-affordance issue, not a recurring-mistake pattern warranting a lesson — if it recurs in a second large inline-template SKILL (e.g., a future orchestrator/runner with nested examples), reconsider then.
- **No weight adjustments recommended.** `cross-source-schema-parity` (w5) applied successfully in the phase's single schema-authorship task; one clean application is consistent with its current weight, not grounds to change it. `three-layered-portability-discipline` (w3) applied cleanly in four tasks but all four are trivial-to-audit markdown surfaces; no evidence it should move.
- **No deprecations or merges.** All five prescribed lessons were prescribed and demonstrably effective this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **mf-1-1** (`generator/skill-implementation.md` + `evaluator/prompt-markdown-only.md` S/P/Po/Q). Prompt effectiveness: high — the generator produced exactly the five deliverables intended, with the deterministic-dispatch lesson embedded as a structural rule rather than background reading. No generator struggles. Validations accurate: Phase Po correctly ACTIVE (project-portable framework), Phases C/A correctly dropped. The task-creation-result's own concern (routes.md descriptions could invent mechanisms) did not materialise — the descriptions are spec-faithful (verified against Requirements 2/3/5/6/8). Well-designed.
- **mf-1-2** (`generator/general.md` + markdown-only evaluator). Prompt effectiveness: high — six category files in donor shape with the SOSTAC×RACE amendments. One in-scope evaluator addition (campaigns.md RACE-tagging symmetry) carried as a documented generator deviation. No friction. Validations accurate (S/P/Po/Q, only Po active from the single prescribed lesson).
- **mf-1-3** (`generator/skill-implementation.md` opus + evaluator S/P/Po/Q **+A+E** + `documentation/deviation.md` sonnet). The phase's most complex task, well-designed for it: the static `schema-file-map.md` context file quoted every Data Models bullet verbatim (parity layer 2); Phase A + Phase E composed the two-pass acceptance audit with inventory-independent enumeration. The registry-seeding decision (17 entries, ids beyond the two anchors proposed with a backport contract) was resolved at task-creation time and is the correct call — a shape-only registry would have broken donor parity and left init unable to scaffold a working registry. The documentation model was raised haiku→sonnet for the heaviest doc workload of the phase (deviation array + meta counter + AVL walk) — justified. One template-prompt defect surfaced (registry grep-scope, Rec 1).
- **mf-1-4** (`generator/skill-implementation.md` + markdown-only evaluator S/P/Po/Q + `documentation/standard.md`). Prompt effectiveness: high — the init donor's four-step/14-file anatomy scaled *down* cleanly to a three-gate/two-directory route ("proportional trimming, not a different shape"). No friction. Validations accurate.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-1-1 | templates/base/standard-pipeline.yaml | 4 (markdown-only evaluator; Po active; brand backfill scope; 2 lessons embedded) | None — standard skill-implementation/markdown-only/standard-doc |
| mf-1-2 | templates/base/standard-pipeline.yaml | (general generator; markdown-only evaluator; Po active) | None |
| mf-1-3 | templates/base/standard-pipeline.yaml | 7 (opus/sonnet/sonnet models; +A+E phases; Po active; static schema-file-map; registry-seed decision; deviation doc variant; 3 lessons) | Deviation doc variant; static-context file carries both inventory and verbatim anchors |
| mf-1-4 | templates/base/standard-pipeline.yaml | (skill-implementation; markdown-only evaluator; handoff-runtime-read) | None |

### Pattern Observations

- **Customisation candidates:** Phase-wide, every task customised the evaluator to the markdown-only variant with Phase Po ACTIVE. This is already the plan's uniform decision for the whole spec, so it is a spec-level constant rather than a template-modification signal — no base-template change warranted. (If markdown-only + Po-active becomes the norm across *future* portable-framework specs, a `base/markdown-framework-pipeline.yaml` preset could be worth extracting, but two specs — brand and marketing — is not yet enough.)
- **Context removal candidates:** None. mf-1-3's single static context file (`schema-file-map.md`) was used and load-bearing; all other context was runtime-read and read.
- **Optional step candidates:** None skipped across the phase.
- **Handoff format candidates:** None — every downstream predecessor-read parsed cleanly; mf-1-3's File 1 maintenance-note is functioning as the intended machine-readable backport contract for mf-2-1/mf-3-1.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/prompt-markdown-only.md` (and any registry-shape sub-check phrasing it carries)
- **Change**: Where a verification instructs a raw `rg -c 'repeatable: true'`-style count against a whole file, specify the count as **entry-scoped** — e.g., `rg -c '^    repeatable: true'` (indent-anchored to registry entries) or a File-block-range-scoped `sed -n '<range>p' | rg -c`. Add a one-line note that a canonical fact legitimately restated in a maintenance comment and a verification table will inflate an unscoped count.
- **Evidence**: mf-1-3 both generator and evaluator process reflections independently flagged that the unscoped count returns 4 (2 entries + 2 prose restatements); the evaluator had to manually re-scope and cross-reference an independent `- id:` count to avoid reading the mismatch as a false failure. I reproduced the 4-count on independent re-run (Appendix A).
- **Rationale**: A future evaluator running the literal instruction unscoped could mis-read the inflated count as a registry-shape failure and either raise a spurious finding or waste a re-run. The fix is a phrasing precision that costs nothing and removes the ambiguity permanently.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a note that when a SKILL deliverable embeds inline template files, the task/generator should identify up front which inline files carry *inner* fenced code blocks (requiring a four-backtick outer fence) so the fence depth is planned rather than tracked by hand mid-Write.
- **Evidence**: mf-1-3 generator reflection — File 3 (session.md) contains an inner ```yaml block needing a four-backtick outer fence while the other 13 blocks use three. No failure occurred (verified post-hoc), but the generator named the hand-tracking of fence depth across a ~900-line single Write as a real risk.
- **Rationale**: Cheap prophylactic against a mismatched-fence corruption in a large single-Write SKILL — a failure mode that would be tedious to diagnose. Applies to any future inline-template SKILL (the orchestrator and runner in Phase 4 both carry nested examples).

---

## Phase 1-Specific Analyses

### Appendix A — Canonical-Schema Parity Audit

Independently re-run against the live `init` SKILL (`.frameworks/marketing/routes/init/SKILL.md`), not trusting the task evaluator's pass.

**(a) Data Models reconcile — every schema bullet and tree path to a File block, copy-op, or documented deferral:**

| Data Models element | Realised as | Verdict |
|---|---|---|
| Registry entry `{id, category, status, weight, repeatable, summary, file}` | File 1 (`frameworks/index.yaml`), inline | RECONCILED — all 7 keys present; 17 entries |
| 6 categories in order, counts 5/4/1/4/1/2 | File 1 `categories:` + per-entry `category:` | RECONCILED — counts verified 5/4/1/4/1/2 (part b) |
| `repeatable: true` only on channel-plan, campaign-plan | File 1 lines 220, 262 | RECONCILED — exactly 2 entries |
| Framework definition (H1 + Purpose + Coverage map + Facilitator notes + Consumes + Primary sources) | File 2 (`framework-detail.md`) | RECONCILED — all 5 H2 sections in the schema comment + body |
| Session appendix (6 keys, order fixed, assumption-tags, 3-prefix provenance) | File 3 (`session.md`) | RECONCILED — order verified (part b) |
| cycle.yaml (id, horizon-months, dates, status, capacity, cadences+grace, seeded-from) | File 7 | RECONCILED — grace 3/7/14 verified (part b) |
| kpis.yaml (kpi-id, objective, race-stage, type, source, target, baseline) | File 8 | RECONCILED — RACE + business-impact/engagement enums present |
| Calendar piece frontmatter (title, status, publish, channel, race-stage, pillar; optional campaign, derivative-of) | File 9 | RECONCILED — 6 required + 2 optional (commented) |
| Log entry (`## YYYY-MM-DD` + `- key: text`) | File 10 | RECONCILED |
| Review files (period, completed, rating; Facts/What worked/didn't/Changes/Top 3; quarterly adds Decisions) | File 11 (monthly), File 12 (quarterly) | RECONCILED — `## Decisions` quarterly-only (part b) |
| plan.md (7 sections + walkable provenance) | File 13 | RECONCILED — 7 H2 sections |
| category-synthesis, questions-index, question-detail, preferences | Files 4, 5, 6, 14 | RECONCILED |
| `frameworks/{id}.md`, `questions/{id}/...`, `categories/{cat}.md` | Copy-ops 2, 3, 1 | RECONCILED — documented empty-source-at-Phase-1 |
| `subjects/{id}/check/`, `cycles/{id}/...` | Deferred to `init-subject` / `new-cycle` | RECONCILED — explicit deferral in Does-NOT-Do |

Fourteen File blocks confirmed (`rg -c '^### File ' = 14`). Every tree path is created, templated, copied, or explicitly deferred. No unaccounted schema or path.

**(b) Per-identifier greps (all present, fixed order/values):**

| Grep | Result |
|---|---|
| 6 appendix keys, fixed order | PASS — questions-deployed(406) → lenses-touched(412) → assumption-tags(414) → provenance-citations(418) → session-retrospective-notes(422) → re-entry-markers(423) |
| 3 provenance prefixes | PASS — `foundation-section:` `discovery-session:` `brand-artefact:` in both File 2 Consumes template (344-346) and File 3 appendix (419-421) |
| cycle.yaml grace 3/7/14 | PASS — lines 590/593/596 |
| kpis 4-stage RACE enum | PASS — `reach \| act \| convert \| engage` (616) |
| calendar status enum | PASS — `idea \| planned \| draft \| review \| scheduled \| published \| killed` (632) |
| review `## Decisions` quarterly-only | PASS — present in File 12 (731), absent from File 11 |
| `total_frameworks: 17` | PASS — line 129 |
| exactly two `repeatable: true` entries | PASS — 2 registry entries (220, 262); the raw unscoped count is 4 due to 2 legitimate prose restatements (see Rec 1) |
| category counts | PASS — 5/4/1/4/1/2 exactly |

**(c) Anti-finding greps (zero hits expected) across `.frameworks/marketing/`:**

`logic-treatment-tags`, `logic_treatment`, `assumption_tags`, `grace_days`, `race_stage`, `foundation_section`, `discovery_session`, `brand_artefact`, `horizon_months`, `kpi_id`, `cycle_id`, `seeded_from`, `framework_id`, `framework_category`, `coverage_lenses` — **all 0 hits.** The corresponding hyphenated forms are all present (sanity-confirmed). The replaced brand appendix key (`logic-treatment-tags`) is absent everywhere.

**Portability sweep** across `.frameworks/marketing/`: `wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`, and `npm run|make up|make down|make ps|docker|wp-admin` — **all 0 hits.**

**Verdict: full parity, no drift.** No Section 1 finding from this appendix. This surface is safe for Phases 2–7 to parity-audit against.

### Appendix B — Registry Seed-Id Sanity Check

File 1 seeds 17 framework ids. The spec anchors channel-plan/campaign-plan (repeatable) and the positional roles 1b (landscape scan, live web research), 1d (capacity envelope), 1e (kpis.yaml writer), 6a (measurement, reads kpis.yaml). Per-id verdict against the category descriptions (Architecture Overview + mf-1-2 category files):

| Category (count) | id | Verdict | Note |
|---|---|---|---|
| situation-objectives (5) | audience-positioning-inputs | plausible | pulls foundation + brand into situation picture |
| | market-landscape-scan | plausible | **anchor 1b** — the live-web-research workshop; summary names it correctly |
| | objective-setting | plausible | input-based cycle-one default noted |
| | capacity-envelope | plausible | **anchor 1d** — hard weekly-hours ceiling |
| | kpi-definition | plausible | **anchor 1e** — writes kpis.yaml, stable stage-tagged ids |
| strategy (4) | positioning | plausible | |
| | conversion-hub | plausible* | L2 — borders on a term vs a workshop; mf-2-1 to confirm the slot |
| | race-structuring | plausible | fixes 4-stage RACE vocabulary |
| | tactical-mandate | plausible | synthesis of positioning + RACE into a mandate |
| channel-plans (1) | channel-plan | plausible | **repeatable: true** — correct |
| content-system (4) | pillar-cluster-architecture | plausible | "content cluster" terminology home |
| | repurposing-engine | plausible | anchor→derivative mechanics |
| | production-workflow | plausible | production cadence within capacity |
| | editorial-calendar | **questionable** | **M1** — framed as the frontmatter-contract restatement (a framework-level fixed schema), not a subject workshop; overlap risk with production-workflow; mf-3-1 to sharpen |
| campaigns (1) | campaign-plan | plausible | **repeatable: true** — correct |
| measurement (2) | measurement-setup | plausible | **anchor 6a** — reads kpis.yaml, never redefines |
| | reporting-rhythm | plausible | defines how monthly/quarterly reviews consume data |

All ids are kebab-case; category counts are exactly 5/4/1/4/1/2; the two repeatable flags are correctly and exclusively placed; all four anchored roles (1b/1d/1e/6a) are recognisably present with correct summaries. Fifteen of seventeen ids are cleanly plausible. One is questionable (`editorial-calendar` → M1, routed to mf-3-1) and one is plausible-with-caveat (`conversion-hub` → L2, routed to mf-2-1). Neither is structurally wrong (no wrong count, no missing anchor role), so neither blocks Phase 1 — this is the cheapest moment to flag them, and the File 1 backport contract makes mf-2-1/mf-3-1 the authoritative owners.

### Assumption Validation Log Disposition

Confirmed the documentation steps recorded grounded "no row closes" dispositions rather than silent skips. Session 3 (mf-1-3) walked all seven rows A1–A7 with per-row reasoning: authoring a schema surface is not validating an assumption against use. Session 4 (mf-1-4) noted A7 (hard-gate discovery / soft-gate brand) is plausibly *touched* by the hard-gate authorship but correctly did not close it — building the gate is not validating that the posture is the *right* one, which is a behavioural/usage-fit judgment deferred to Phase 8. This is the correct disposition: an unchanged "Pending" row here is not a finding, because no assumption was actually validated by template authorship. `git diff` on spec.md confirmed empty — no AVL edit was made or warranted. Grounded, not a false-absence claim.

---

## Recommendation: APPROVE

Phase 1 is sound. The canonical-schema surface — the load-bearing artefact every later phase parity-audits against — is clean on independent re-run: full schema parity, airtight portability, correct idempotence/hard-gate partition, and coherent cross-deliverable identifiers. All five prescribed lessons are confirmed by code evidence and were effective. There are no Critical or High findings.

The one Medium (M1, `editorial-calendar` scope) and the two Lows are **forward-routed to the id-owners** (mf-3-1 for M1/content-system, mf-2-1 for L2/strategy) under the explicit File 1 backport contract — they are Phase-1 *proposals* the plan deliberately deferred to Phases 2–3 for finalisation, not Phase-1 defects requiring a review-fix. Catching them here (rather than after mf-3-1 builds definition files on top) is exactly the cheap-detection value the review is for; no id caught now needs backporting later.

No review-fix cycle is required. Phase 2 (mf-2-1) may proceed, carrying M1 and L2 forward as sharpening inputs to its id-authoring work.
