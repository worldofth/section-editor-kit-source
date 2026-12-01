# Full-Spec Review: marketing-framework

## Executive Summary

The marketing-framework spec authored a coherent, complete third sibling praxis framework (discovery → brand → marketing): eleven routes, seventeen framework definitions with question corpora, six ordered categories, six canonical schemas, and three genuinely novel mechanisms (instance parameterisation, living documents, cadence machinery) that the brand donor had no analogue for. Every load-bearing closure check passes — all eight phase reviews are present in canonical form, the six canonical schemas hold byte-parity across the init-template / runner / reader touchpoints, the shared runner carries zero category- or framework-conditional branching, the portable `.frameworks/marketing/` tree leaks no project or subject identifier, and all ten Acceptance Criteria re-affirm as MET. The single code finding is a cosmetic frontmatter inconsistency in `init-subject`; two governance items routed here from Phase 8 (a lesson weight-drift and a template-note evaluation) are dispositioned in Sections 2 and 3. The recommendation is **REQUEST_CHANGES** for a tightly-scoped, mechanical review-fix pass to land those two housekeeping edits before closure — the spec is otherwise APPROVE-quality.

## Changes Overview

The deliverable is markdown/YAML/SKILL infrastructure with no runtime code and no browser surface, so the mechanical validation rows are N/A:

| Check | Result | Note |
|------|--------|------|
| type-check (`npm run type-check`) | N/A | No TypeScript added by this spec |
| lint (`npm run lint`) | N/A | No runtime code |
| test (`npm run test`) | N/A | Phase 8 main-thread behavioural validation IS the test coverage (Appendix C/E) |
| build (`npm run build`) | N/A | No build artefact |
| PHP / e2e | N/A | No PHP or browser surface |

The verification surface for this closure review is Appendices A–E below plus the eight phase reviews. 566 files changed across the spec's commit range (`20a30650`~1..HEAD); the substantive deliverables are the eleven route SKILLs under `.frameworks/marketing/routes/`, the 17 definitions + 17 corpora under `.frameworks/marketing/templates/`, the six category files, `.claude/skills/marketing/SKILL.md`, and the `.frameworks/README.md` registration.

| File group | Assessment |
|------|------------|
| `.frameworks/marketing/routes/*/SKILL.md` (11 routes) | PASS — schema parity, gate-polarity, paired Boundaries, foundation refusals all correct; one Low frontmatter drift on `init-subject` |
| `.frameworks/marketing/routes/init/SKILL.md` (14 inline schema templates) | PASS — canonical source of all six schemas; registry shape 17 / 5-4-1-4-1-2 / two repeatables correct |
| `.frameworks/marketing/templates/frameworks/*` (17) + `templates/questions/*` (17) | PASS — 1:1 with registry; sections, Consumes gates, hyphenated keys all conform |
| `.frameworks/marketing/templates/categories/*` (6) | PASS |
| `.claude/skills/marketing/SKILL.md` (dispatch) | PASS — routes all 11; zero project-id leak |
| `.frameworks/README.md` | PASS — marketing registered alongside praxis/discovery/brand |

## What's Good

- **The single-runner discipline is architecturally clean and behaviourally proven.** `marketing-framework/SKILL.md` executes all seventeen frameworks through one shared body with zero category/framework branching (Appendix B.4), reading each dispatched definition's Facilitator notes verbatim so all variance — capacity arithmetic, RACE tagging, web-research affordance, referral counsel — lives in the definitions. The Boundaries section explicitly names a runner-body conditional a "Critical finding requiring refactor," and the grep confirms none exists.
- **Schema parity is genuinely byte-symmetric across touchpoints.** The six-key session appendix, cycle.yaml, kpis.yaml, review-file, log, and calendar schemas are authored once in the init inline templates and restated identically in the runner's artefact-close contract, the orchestrator's cadence reader, the new-cycle writer, and the review / synthesise-plan / category-retrospective readers. Every restatement carries a self-referential "any drift is a finding" note, and no drift exists.
- **The novel mechanisms cohere end-to-end.** The cyclical loop closes cleanly: workshop 1e writes `kpis.yaml`; the orchestrator and reviews reference it without redefining it; the quarterly review's `## Decisions` feed `new-cycle`'s pre-seed byte-for-byte (Scenario e); the two-namespace provenance schema ships in templates for the deferred `marketing-impact` route without that route being built.
- **The shame-free recovery design is a first-class, cross-surface contract.** The orchestrator's overdue-tier catch-up offer (Element 3) and the review route's gap-recovery (Phase 1) are one recovery described byte-for-byte across producer and consumer — no debt ledger, no enumerated miss list, no cumulative count — and Phase 8 exercised both against a live two-month gap.
- **The AVL closes honestly.** A1/A5/A6 confirmed with specific scenario+observation citations; A7 confirmed with an explicit hard-behavioural / soft-structural scope note; A3/A4 correctly held Pending as deferred-by-design first-cycle reality tests. No row is overstated.
- **Cross-phase task-design quality is high and evolves visibly** — the mid-spec spin-out of `markdown-content-authoring.md` from a thrice-repeated `general.md` reshape is a textbook example of the review loop repairing the catalogue (Section 3).

---

## Section 1: Code Findings

Every dimension the base template defines is applied below. Standard Analysis Dimensions render mostly N/A for a markdown/YAML deliverable and are recorded explicitly:

- **Security**: N/A — SKILL/markdown/YAML prose only; no auth, input handling, or secrets surface.
- **Type safety**: N/A — no TypeScript/PHP added.
- **Logic correctness (SKILL-prose contract sense)**: PASS — each route's stated behaviour matches its prose; all eleven routes carry paired `## Boundaries` + `## What This Route Does NOT Do`; the runner carries zero category/framework-conditional branching (Appendix B.4).
- **Pattern consistency**: PASS with one Low (L1 below) — frontmatter, communication style, refusal gates, lazy loading, and gate-polarity are consistent across the eleven routes except `init-subject`'s frontmatter.
- **Performance**: N/A.
- **Test coverage**: PASS — Phase 8 behavioural validation is intact (Appendix E); `tasks/mf-8-1/generator/validation-evidence.md` remains present and grounds the AVL rows.

### Critical (C)

None.

### High (H)

None. No cross-phase data-flow break, no six-key/registry drift between init template and runner/reader, no missing refusal gate in a subject-scoped route, no fabricated gate in a non-gated route, and no open coordination note.

### Medium (M)

None. (The `out-of-scope-validation` lesson weight drift explicitly routed to this review is dispositioned in Section 2 per the prompt's routing, not here.)

### Low (L)

**L1 — `init-subject` frontmatter omits `argument-hint`, `user-invocable`, and `model` that all sibling argument-taking routes carry.** (`.frameworks/marketing/routes/init-subject/SKILL.md:1-4`)

`init-subject` is a subject-scoped, user-invocable route that takes a required `{subject-id}` positional argument (its Argument Contract names it at line ~16), yet its frontmatter carries only `name` and `description`. Every one of the other ten routes that takes an argument declares `argument-hint`, `user-invocable`, and `model` (and the two opus/max routes add `effort`):

| Route | frontmatter fields |
|---|---|
| init | name, description |
| **init-subject** | **name, description** |
| marketing / marketing-framework | name, description, argument-hint, user-invocable, model, effort |
| log / review / new-cycle / synthesise-plan / check | name, description, argument-hint, user-invocable, model |
| category-retrospective / review-questions | name, description, argument-hint, user-invocable, model, effort |

The root cause is that `init-subject` (a Phase 1 route with no brand donor — brand's subject directories materialise on first workshop) patterned its frontmatter on its Phase-1 sibling `init` rather than on the argument-taking-route convention that the nine Phase 4–7 routes follow. Note that `init`'s minimal `name`+`description` frontmatter is **correct** — it is inherited verbatim from both the brand and discovery donor `init` routes (both carry only `name`+`description`), and `init` takes no argument, so its missing `argument-hint` is justified. `init-subject` is the genuine outlier: it is the only argument-taking, user-invocable route in the set lacking these fields.

**Failure scenario**: functional impact is nil — the marketing dispatch skill resolves `/marketing <route>` by directory name, not by frontmatter, and does not read `argument-hint`/`model` (verified: no such reference in `.claude/skills/marketing/SKILL.md`). The impact is consistency and discoverability only: a maker inspecting the route set sees one route that does not declare its argument or model the way its ten siblings do.

**Recommendation (review-fix)**: add to `init-subject`'s frontmatter — `argument-hint: <subject-id>`, `user-invocable: true`, and `model: sonnet` (matching the other lightweight bootstrap routes `new-cycle`/`check`/`log`). This is a three-line mechanical edit within the `init-subject` edit boundary.

### End-to-End Data Flow Analysis

All primary producer→consumer chains are intact at every touchpoint with identical field names and shapes:

- **The six canonical schemas** are authored once in the init inline templates (Files 1–14) and restated identically downstream. Verified touchpoints: the six-key session appendix (`questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`) is byte-identical across the init `session.md` template (File 3), the runner's Element 3 artefact-close schema (which self-declares it "mirrors the session template in `.frameworks/marketing/routes/init/SKILL.md`"), and the `category-retrospective` / `synthesise-plan` reads (Appendix B.2 — PASS). `cycle.yaml` is identical across the init template (File 7), the `new-cycle` writer, and the orchestrator's cadence reader (Appendix B.3 — PASS). `kpis.yaml` is written once by workshop 1e (`kpi-definition`) and only referenced — never redefined — by `measurement-setup` and the review routes (B.3 — PASS).
- **The consumption contract** resolves: each framework definition's `## Consumes` declares upstream inputs with hard/soft gate posture against verified discovery-foundation and brand paths. Spot-verified on `capacity-envelope` (`foundation-section: Brand purpose` — hard) and `channel-plan` (`foundation-section: Audience` — hard; `discovery-session: cx-journey-v1.md`, `brand-artefact: voice.yaml` — soft), matching spec A7. The hard/soft posture is declared per-entry and the runner honours the declared posture rather than inventing a uniform gate.
- **The cyclical loop** is closed and consistent: `kpis.yaml` producer→consumer verified above; the quarterly `## Decisions` (produced by `review`) feed `new-cycle`'s pre-seed (consumed, surfaced-not-synthesised, verified in Scenario e); `synthesise-plan` derives `plan.md` with walkable provenance from session artefacts. No datum is produced-but-never-consumed or consumed-but-never-produced. The one forward-looking contract — the two-namespace provenance citation schema (`foundation-section:` / `discovery-session:` / `brand-artefact:`) — is present in the session template and used consistently by the runner and `category-retrospective`, shipped for the deferred `marketing-impact` route.

### Cross-Phase Consistency

Consistent across all eleven routes: route SKILL heading spine, the prose-over-lists communication style, the per-subject discovery-foundation refusal (present in all seven subject-scoped routes; correctly absent from the subject-agnostic `review-questions` and project-scoped `init`), paired Boundaries sections (11/11), hyphenated YAML keys throughout, lazy context loading held structurally in both orchestrator and runner, and gate-polarity. The one drift is L1 (`init-subject` frontmatter).

**Gate-polarity is correct in both directions.** The verbatim phase-gate sentence family ("Wait for user to explicitly approve moving forward…") is present in the five genuinely gated routes (`marketing-framework`, `review`, `synthesise-plan`, `category-retrospective`, `review-questions` — each of which has a `## Phase-Gated … Flow` with numbered phases per its `session-skill.md` design) and absent from the six non-gated routes (`init`, `init-subject`, `marketing`, `log`, `check`, `new-cycle`). No gate is missing from a gated route and none is fabricated in a non-gated route. *(Clarifying note for the record: this review's dimension-2 checklist illustratively grouped `synthesise-plan` among the non-gated routes; the shipped route is correctly gated-by-design per its Phase-6 `session-skill.md` selection and was APPROVED so at mf-6-review. The routes are correct; the checklist's illustrative list was imprecise — not a spec defect.)*

The dispatch SKILL at `.claude/skills/marketing/SKILL.md` routes all eleven routes and leaks no project identifier.

### Completeness Check

Spec + plan vs built, complete:

- **11 routes shipped** across their phases; `ls .frameworks/marketing/routes/` returns exactly 11 with no `marketing-impact` (correctly out of scope).
- **17 framework definitions + 17 question corpora** exist under `templates/frameworks/` and `templates/questions/`, 1:1 with the registry `file:` pointers; the six category guidance files exist.
- **Registry** seeds 17 entries across the six ordered categories at counts 5/4/1/4/1/2 with `repeatable: true` on exactly `channel-plan` and `campaign-plan` (Appendix B.1).
- **All ten Acceptance Criteria MET** (Appendix C).
- **Planned capabilities dropped**: none. **Unplanned additions**: none beyond the plan's human-approved scope adds (the brand registry backfill in mf-1-1; the `markdown-content-authoring.md` catalogue spin-out — a template asset, not a deliverable). The `marketing-impact` route is confirmed NOT built while its two-namespace citation schema DID ship in the templates.

### Component Boundary Analysis

Clean handoffs across the four seams (init/init-subject scaffolding → orchestrator → shared runner → living-document/cycle/evolution routes). The orchestrator's dispatch shapes match the runner's argument contract, including the optional `{instance-id}` third positional supplied only for `repeatable: true` frameworks. The runner's session artefacts match what `category-retrospective`, `synthesise-plan`, and `review` consume; `new-cycle`'s pre-seed reads exactly the `## Decisions` shape the quarterly `review` writes. No overlapping responsibilities, no gaps, no stale cross-references. The mf-5-review cross-SKILL contract drift (the `log` route overclaimed an orchestrator log-suggestion surface) stayed closed — the fix softened the log claim, the orchestrator's lazy-walk carries no `/marketing log` step, and the mf-5-1 note reads `(closed: phase-5-review)`.

### Previous Review Integration

All eight phase reviews are present in canonical form (Appendix A). Every REQUEST_CHANGES remediation and every coordination note reached closure:

- **Literal phase-review verdicts**: APPROVE for phases 1, 2, 3, 4, 7, 8; REQUEST_CHANGES for phases 5 and 6. Review-fix remediation nonetheless ran in-phase for phases 1–7 (each has a `review-fix-result-1.md` handoff applying Lows/Mediums and/or template-catalogue updates); phase 8's single Low (A6 citation granularity) was applied to spec.md as observations #2 and #6. *(Clarifying note: this review's framing that "phases 1,3,4,5,6,8 closed via REQUEST_CHANGES and 2,7 clean" does not match the literal `## Recommendation:` lines — the accurate reading is above. This is a characterisation nuance in the review prompt, not a spec defect; the substantive point — that every finding was remediated — holds.)*
- **Forward-routed findings landed**: Phase 1's M1 (`editorial-calendar` schema-restatement overlap) / L1 / L2 were routed to the id-owners mf-2-1 / mf-3-1 and landed clean per those reviews.
- **Open-coordination-note sweep (whole-spec)**: zero open notes. Every `COORDINATION-NOTE (open)` grep hit across `progress/` and `tasks/` is either template/mechanism-description prose or a closed-note reference; mf-5-review recorded "0 emitted open-note tokens." The measurement.md note (closed phase-3 review-fix), the mf-5-1 log overclaim (closed phase-5-review), the mf-6-2 routes.md drift (closed phase-6-review), and the mf-6-3 negation gotcha (closed, no code change) are all dispositioned; phases 7 and 8 registered zero.

### Spec Fidelity

Zero silent drift. The `meta.deviation_tracking` block records `current_count: 1` with `tasks_with_deviations: [mf-4-1]`, and the index carries exactly one `budget_counted: true` (mf-4-1) against six `budget_counted: false` pre-approved authority sites — matching the meta count. mf-4-1's single budget-counted deviation (the orchestrator completeness model implemented as glob-derived enumeration rather than the spec's illustrative "email: done; linkedin: pending" declared-intent display, because pull-based awareness supplies no "pending" roster) is honestly recorded as the A1/A5 evidence the AVL cites, and the shipped orchestrator's Element 1 prose reflects it faithfully ("presents each repeatable framework as open for further instances — never as 'complete'"). The other recorded deviations (`pre_approved: true, budget_counted: false`) are the planner-anticipated authority sites that did not move scope — the registry-id finalisation sites in mf-1-3 / mf-2-1 / mf-3-1 (no renames occurred) and mf-8-1's AVL-write routing (a single-writer pipeline-shape decision). All are recorded regardless of outcome per the documentation prompt's instruction.

### Process Observations

#### Systemic Friction Points

The dominant cross-phase friction was **evaluator grep-authoring hazards**, re-discovered task after task: substring collisions (`positioning` ⊂ `audience-positioning-inputs`; `channel-plan` ⊂ `channel-plans`; `measurement` ⊂ `measurement-setup`), leading-dash `rg -F -- '…'` end-of-options aborts (mf-6-1), anchored-vs-unanchored parity greps (mf-5-2, mf-7-1), entry-scoped vs whole-file `repeatable:` counts, and definitional-reference gate-count inflation (mf-7-1/7-2). This recurred because `templates/evaluator/prompt-markdown-only.md` initially lacked a codified grep-hazards checklist. The friction was progressively codified into that template across the review-fixes (entry-scoped count discipline, bracketed-optional-segment filename greps, leading-dash `rg -F`, negation-prose disambiguation, and — at Phase 7 — the fourth donor-vocabulary legitimacy class). By closure these codifications had largely closed the friction: I could run every Appendix B count cleanly using the entry-scoped disciplines, and no residual grep-hazard surfaced in the last two phases. The codification worked, but it trailed the friction by several phases rather than pre-empting it.

#### Phase-over-Phase Improvement

Improvement is visible and monotonic. Prompt/handoff quality was high from Phase 1 (uniform five-part task-creation handoff shape with explicit "considered and excluded" reasoning) and did not regress; what deepened was precedent density — later tasks runtime-read what actually landed (mf-3-1 folds mf-2-1's deviations as settled facts; mf-7-2 does a two-source donor+sibling read), cross-task handshakes hardened after review (referral-first became a named single-line key; instance-neutrality got paired positive/negative examples), and late authors caught cross-artefact drift proactively (mf-8-1 flagged the lesson weight discrepancy and routed it here rather than adjudicating locally).

#### Step-Specific Patterns

Generator reflections consistently reported schema-parity and predecessor-read work as the load; evaluator reflections consistently reported grep-authoring friction (above); review/documentation reflections consistently reported the `current_phase` boundary-advance mechanics as brittle. This step-specific split is clean signal: the grep friction is an evaluator-template problem, the phase-advance brittleness is a documentation-template problem — both named in Section 3.

#### Prompt Improvement Recommendations

1. **`templates/evaluator/prompt-markdown-only.md` — codify the grep-hazards checklist as a first-class section** (evidence: recurring substring-collision / leading-dash / entry-scoped-count friction across mf-1-3, mf-4-2, mf-5-2, mf-6-1, mf-7-1/7-2). Most of the family was closed piecemeal via review-fix codifications (entry-scoped counts at mf-1-review; bracketed filename greps at mf-4-review; leading-dash `rg -F` + a new Search-Tool Discipline section in `review/phase-review.md` at mf-5-review; `-i` mandate and standalone expected-failure probes at mf-6-review; the fourth donor-vocabulary legitimacy class at mf-7-review) — and the later phases confirm these held ("pre-empted, count 0"). Two minor residues remain un-codified at closure: (i) `rg -F` disabling `|` alternation (a suggestion left open at mf-6-review) and (ii) coverage-map `-A` window overreach (a prompt change recommended at mf-2-2 but not shown applied). Formalise the accumulated set plus these two residues into one checklist so future markdown-framework specs inherit it from task one rather than re-discovering it.
2. **`templates/documentation/review.md` — make the `current_phase` phase-advance wording robust to the starting index** (evidence: the identical M1 correctness fix was needed on both mf-final and mf-review-full, where "stays 999" was copied from the brand precedent whose index already sat at 999 — a false premise for a spec at phase 8). This is a two-task recurrence pointing at brittle template wording.
3. **Add an explicit non-gated-conversational-route generator branch** (evidence: mf-4-1, mf-5-1, mf-6-1, mf-6-3 each had to defensively declare "NOT session-skill.md" and cite a four-instance precedent). See Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The lessons prescribed across the spec — `deterministic-dispatch-vs-dynamic-execution`, `three-layered-portability-discipline`, `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`, `two-pass-acceptance-audit`, `spec-assumption-verification`, `conversational-vs-autonomous`, `conversational-skill-validation-discipline`, `out-of-scope-validation` — were each confirmed applied by the code, not merely self-reported, and each phase review verified its prescriptions held. `cross-source-schema-parity` (w5) is vindicated by the byte-parity this closure re-confirms; `three-layered-portability-discipline` (w3) is vindicated by the zero-leak portability result (Appendix D); `conversational-skill-validation-discipline` (w4) is vindicated by the intact Phase 8 evidence (Appendix E). No lesson was prescribed-but-unapplied, and none was violated.

### Suggested Actions

**Reconcile the `out-of-scope-validation` weight drift (routed here from mf-8-review).** `.context/praxis/lessons/index.yaml` line 85 records `weight: 5` while the detail file `.context/praxis/lessons/out-of-scope-validation.md` records `## Weight: 4 (core)`. The index's `5` is the anchor — it is the value every recent lessons-index read treats as canonical, and its sibling `test-failures-never-out-of-scope` and the composing `regression-not-reproducible-is-a-valid-outcome` lesson both cite `out-of-scope-validation (weight 5)`. **Recommendation (review-fix, applied inline regardless of the Section 1 path)**: correct the detail file `.context/praxis/lessons/out-of-scope-validation.md` from `## Weight: 4 (core)` to `## Weight: 5 (core)`. This is a one-line metadata edit; the index is not changed.

No other lesson recommendations: no new lessons (every cross-phase pattern observed is already captured — the schema-parity, portability, predecessor-read, and conversational-validation disciplines all have lessons that were prescribed and applied), no weight adjustments beyond the reconciliation above, no summary rewrites, no deprecations (every prescribed lesson was exercised this spec), and no merges.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

All 28 tasks carry both `manifest.yaml` and `task-creation-result.md` (no convention-predating gaps). Generators produced what the task-creation reasoning intended in every case; the create-next-tasks review gate caught real defects before dispatch (mf-1-3 3 fixes, mf-2-review structural `handoffs: all` fix, mf-4-1 M1, mf-6-1 2 fixes, mf-7-x M1/M2/M3, mf-8-1 4 Lows, mf-final/mf-review-full M1). Validations arrays were uniformly `validations: []` verified against `commands.json` — correct for a markdown/YAML deliverable with no runtime gate; the evaluator carried the load via `prompt-markdown-only.md`'s conditional phases (A/C/E/Po/Behavioural-S), which was the right selection.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution**: high and structurally consistent from Phase 1; no early-vs-late regression. Cumulative precedent density and predecessor-read discipline deepened across phases.
- **Task-creation handoff usefulness**: strongly useful downstream — later tasks stood on codified precedent ("the spec's settled convention," "the four-instance non-phase-gated precedent") rather than re-arguing, and runtime-read the landed predecessor rather than the plan's description of it.
- **create-next-tasks review-loop effectiveness**: effective — its single biggest positive output was spinning out `markdown-content-authoring.md` from the thrice-repeated `general.md` reshape. Its recurring findings (grep hazards; `current_phase` mechanics) point at the concrete catalogue actions below.
- **Systemic patterns**: one systematic misselection shipped-and-self-corrected (`general.md` for pure content authoring → `markdown-content-authoring.md`); one latent selection ambiguity navigated-but-unresolved (SI-vs-SS for non-gated conversational routes).

### Manifest Summary

| Task | Phase | Base pipeline | Customisations | Template deviations |
|------|-------|--------------|----------------|---------------------|
| mf-1-1 | 1 | generator/skill-implementation.md | 4 | stripped session-skill machinery; brand-registry backfill |
| mf-1-2 | 1 | generator/general.md | 4 | GEN reshaped as static-markdown content brief |
| mf-1-3 | 1 | generator/skill-implementation.md | 7 | opus; +Phase A/E; one static context file (unique in spec) |
| mf-1-4 | 1 | generator/skill-implementation.md | 5 | SI + grafted Pre-init-Refusal donor |
| mf-2-1 | 2 | generator/general.md | 8 | GEN reshaped as content brief (repeat); +Phase C/A |
| mf-2-2 | 2 | generator/general.md | 7 | GEN reshaped as content brief (repeat) |
| mf-3-1 | 3 | generator/markdown-content-authoring.md | 9 | first prescribed use of the new template |
| mf-3-2 | 3 | generator/markdown-content-authoring.md | 9 | brand-donor read dropped (third-sibling rule) |
| mf-4-1 | 4 | generator/skill-implementation.md | 5 | opus; deliberately NOT session-skill (single-response) |
| mf-4-2 | 4 | generator/session-skill.md | 6 | Element 7 → shared-runner-gateway pattern |
| mf-5-1 | 5 | generator/skill-implementation.md | 7 | SI non-gated ad-hoc branch (NOT SS) |
| mf-5-2 | 5 | generator/session-skill.md | 7 | 7-row bi-directional parity table |
| mf-6-1 | 6 | generator/skill-implementation.md | 9 | SI non-gated bootstrap (NOT SS) |
| mf-6-2 | 6 | generator/session-skill.md | 8 | SS synthesis branch (gated) |
| mf-6-3 | 6 | generator/skill-implementation.md | 7 | SI ad-hoc branch; lessons: [] |
| mf-7-1 | 7 | generator/session-skill.md | 7 | retrospective-loop branch; donor runtime-read |
| mf-7-2 | 7 | generator/session-skill.md | 6 | corpus-work branch; +landed-sibling read |
| mf-8-1 | 8 | generator/general.md | 7 | GEN native (Conversational-vs-Autonomous section); +Phase Behavioural-S |
| review tasks (×8) | 1–8 | review/phase-review.md | 5–7 | 2–4 appendices scaled to verification surface; spine verified against canonical, not predecessor |
| mf-review-full | 999 | review/full-spec-review.md | 8 | 5 appendices; Appendix B retargeted, E net-new |
| mf-final | 999 | generator/general.md | 5 | GEN native; Closure Disposition widening |

### Cross-Phase Template Usage

- **generator/general.md** (mf-1-2, 2-1, 2-2, 8-1, mf-final; 5 tasks, 4 phases) — **poorly-evolved early, self-repaired**: reshaped into a static-content brief three times (core coding discipline stripped), then used near-natively once the deviating use-case was spun out. The clearest catalogue-evolution arc in the spec.
- **generator/markdown-content-authoring.md** (mf-3-1, 3-2; 2 tasks, 1 phase) — **well-evolved**: net-new template codified at the Phase-2 review-fix directly from the general.md reshape; both tasks filled its slots cleanly. The single clearest catalogue improvement the spec produced.
- **generator/session-skill.md** (mf-4-2, 5-2, 6-2, 7-1, 7-2; 5 tasks, 4 phases) — **well-evolved / no change needed**: cleanest fit; every use named a template-supported branch and later tasks hugged it more closely.
- **generator/skill-implementation.md** (mf-1-1, 1-3, 1-4, 4-1, 5-1, 6-1, 6-3; 7 tasks, 4 phases) — **navigated-by-convention**: carried four unrelated non-gated route shapes; authors correctly rejected the SS default each time but had to re-declare "NOT session-skill.md," an unresolved catalogue gap.
- **review/phase-review.md** (8 tasks) — **well-evolved / drift resisted**: every use from mf-2-review on verified the spine against the canonical template (not the predecessor), per the `phase-review-format-drift` lesson; appendix count scaled to the phase's verification surface. Customisation is appropriate per-phase, not drift.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| review-fix `dynamic: handoffs: all` | 8 | all review tasks | incorporate into review-pipeline base default (currently `from:review`) |
| Evaluator Phase Po ACTIVE (project-portable) | ~all build tasks | mf-1-1…mf-8-1 | add a "portable-framework" evaluator flag rather than per-task override |
| markdown-only evaluator + `validations: []` | 28 | all | candidate markdown-framework base-pipeline variant |
| "no static context file — anchors embedded" | ~all build tasks | mf-1-2 on | codify as a schema-parity-task default |
| "spine verified against canonical, not predecessor" | 7 | review tasks | bake into review template's authoring header |
| SI "NOT session-skill, non-gated Shape Declaration" | 4 | mf-4-1/5-1/6-1/6-3 | add explicit non-gated-conversational-route branch (below) |

### Composition Diagram Accuracy

One systematic misselection was routed-and-corrected (general.md for content authoring → new markdown-content-authoring.md); one latent ambiguity persists (SI-vs-SS for non-gated conversational routes — the diagram's selection criteria default toward session-skill.md and had to be overridden four times).

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template) — **Template**: `templates/evaluator/prompt-markdown-only.md`. **Change**: consolidate the grep-authoring disciplines already codified piecemeal across the spec's review-fixes (entry-scoped `repeatable:` counts, bracketed-optional-segment filename greps, leading-dash `rg -F --`, substring-collision anchoring, negation-prose disambiguation, the fourth donor-vocabulary legitimacy class) into one first-class "grep hazards" checklist. **Evidence**: the same hazard class was re-discovered in mf-1-3, mf-4-2, mf-5-2, mf-6-1, mf-7-1/7-2. **Rationale**: pre-empt the friction from task one in future markdown-framework specs instead of trailing it by several phases.

**Recommendation 2** (priority: medium, scope: single-template) — **Template**: `templates/documentation/review.md`. **Change**: make the `current_phase` phase-advance wording robust to the starting index rather than assuming the brand precedent's already-999 state. **Evidence**: the identical M1 correctness fix was needed on both mf-final and mf-review-full. **Rationale**: a two-task recurrence of the same copy-from-precedent false premise.

**Recommendation 3** (priority: low, scope: diagram + single-template) — **Change**: add an explicit "ad-hoc / non-gated conversational route" generator branch (or a documented selection criterion) so `skill-implementation.md` selection for single-response / one-question-then-mechanical routes is first-class rather than an override. **Evidence**: mf-4-1, mf-5-1, mf-6-1, mf-6-3 each defensively declared "NOT session-skill.md." **Rationale**: end the repeated disclaimer and remove the latent misselection risk.

**Dispositions of the two items routed here from mf-8-review**: the `out-of-scope-validation` weight drift is handled in Section 2 (a lessons-governance edit, not a template change). The **`ls`→`eza` mtime note and "Read spec.md before the first AVL Edit" convention note** are dispositioned as **no-change**: the existing codifications already cover them — `prompt-markdown-only.md` already carries the `stat --format='%y %n'` mtime guidance (the sanctioned form that sidesteps the `ls`→`eza` alias), and `documentation/standard.md` already carries the `git diff -- spec.md` post-audit verification that makes a pre-Edit spec.md read discipline redundant. No `templates/documentation/*` or `templates/evaluator/*` addition is warranted for these two.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Mechanical sweep for phases 1–8:

```
OK phase-1   OK phase-2   OK phase-3   OK phase-4
OK phase-5   OK phase-6   OK phase-7   OK phase-8
```

All eight canonical `reviews/phase-{N}-review.md` files exist (directory listing confirms exactly these eight). No MISSING entry; no per-task handoff needs propagation. **Result: PASS (8/8).**

### Appendix B — Framework Schema Self-Consistency Audit

Because there is no live subject (the `.context/marketing/` tree is runtime-scaffolded by `init` and was never committed — Phase 8 used throwaway fixtures removed at close, by design), the canonical registry and schema surface audited here is the init route's inline File-1…File-14 blocks plus the portable templates, cross-checked against the runner/orchestrator/reader restatements.

**B.1 — Registry shape. PASS.** The init File-1 registry (`.frameworks/marketing/routes/init/SKILL.md:90-282`) seeds `total_frameworks: 17` across the six ordered categories `situation-objectives, strategy, channel-plans, content-system, campaigns, measurement` at per-category counts 5/4/1/4/1/2, with `repeatable: true` on exactly `channel-plan` and `campaign-plan`. Entry-scoped verification confirmed 17 `- id:` entries and 2 entry-scoped `repeatable: true` flags on the correct two frameworks; all 17 `file:` pointers resolve 1:1 to `templates/frameworks/*.md` and to `templates/questions/*/` corpus dirs. The orchestrator carries an inline registry-shape validator asserting the same invariants at runtime.

**B.2 — Six-key session-artefact appendix parity. PASS.** The key set and order — `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` — is byte-identical across the init `session.md` template (File 3), the runner's Element 3 artefact-close schema (which self-declares the mirror), and the `category-retrospective` (Context Loading step 9 + Element 1) and `synthesise-plan` reads. `assumption-tags` correctly replaces brand's `logic-treatment-tags` (the cycle-one epistemic re-key), and `provenance-citations` carries exactly the three prefixes.

**B.3 — cycle.yaml / kpis.yaml parity. PASS.** `cycle.yaml` carries `cycle-id`, `horizon-months` (6|12), `start-date`, `end-date`, `status` (active|closed), `capacity` (hours-per-week/budget-per-month/notes), `cadences` (log/monthly-review/quarterly-review each with `due` + `grace-days` at 3/7/14), and `seeded-from`, consistently across the init template (File 7), the `new-cycle` writer, and the orchestrator's cadence reader (which quotes the cadences block verbatim). `kpis.yaml` carries `kpi-id`, `objective`, `race-stage`, `type`, `source`, `target`, `baseline`, is written by workshop 1e (`kpi-definition`), and is only referenced by `measurement-setup` and the review routes — never redefined.

**B.4 — Zero-branching runner grep. PASS.** `rg "if category|category ==|switch.*category|if framework|framework =="` against `.frameworks/marketing/routes/marketing-framework/SKILL.md` returns zero executable matches. The runner's prose additionally commits to the discipline explicitly and names a runner-body conditional a Critical finding.

**B.5 — Living-document schema parity. PASS.** The calendar-piece frontmatter (`title`, `status`, `publish`, `channel`, `race-stage`, `pillar`; optional `campaign`, `derivative-of`), the `## YYYY-MM-DD` + `- key: text` log grammar, and the review-file frontmatter (`period`, `completed`, `rating`) + section shape (`## Facts`, `## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities`; quarterly adds `## Decisions` with `- {channel or pillar}: double-down | adjust | stop — {rationale}`) match between the init templates (Files 9–12) and the `log` / `review` route readers.

**Appendix B result: all five sub-checks PASS — the AC9 evidence surface is clean.**

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | init scaffolds + idempotence refusal; no subject arg; reads no discovery state | init SKILL Steps 1–4, Boundaries | **MET** |
| AC2 | init-subject + per-subject foundation refusal in every subject-scoped route | init-subject Gate 2; foundation refusal present in all 7 subject-scoped routes | **MET** |
| AC3 | orchestrator single-response 4-element / zero-write / overdue-outranks | marketing SKILL Four-Element Contract + read ceiling; Scenario (a) | **MET** |
| AC4 | runner singular-vs-repeatable arg contract; per-instance re-entry; six-key appendix; narrow commit | marketing-framework Branches 5/6, Element 1/3/4; Appendix B.2; Scenario (d) | **MET** |
| AC5 | log single-exchange; monthly/quarterly review pre-fill + closes log | log Element 1/2; review Element 1–6; Scenarios (a)(b) | **MET** |
| AC6 | capacity push-back with named arithmetic; input-based cycle-one objectives | capacity-envelope.md cost table + push-back move; Scenario (c) | **MET** |
| AC7 | new-cycle id-derivation, at-most-one-active, pre-seed | new-cycle derivation table, Gate 4, Rollover; Scenario (e) | **MET** |
| AC8 | synthesise-plan ~2-page plan with walkable provenance | synthesise-plan Element 1/3, plan.md template (File 13) | **MET** |
| AC9 | all structural audits pass | Appendix B (all five PASS); 11 Boundaries + 11 NOT-Do; hyphenated keys; README registration | **MET** |
| AC10 | five behavioural scenarios pass reconciled across three layers | mf-8-review APPROVE + validation-evidence.md (5/5 PASS) | **MET** |

No DRIFTED verdict. AC10 is re-affirmed from the intact `validation-evidence.md` and phase-8-review without re-running the scenarios or modifying the evidence file; AC1–AC9 re-affirm from the framework prose and the Appendix B results.

### Appendix D — Cross-Spec Portability Residue

```
rg -Fi 'wp-component-editor' .frameworks/marketing/           → 0 matches
rg -Fi -e '-sek-' -e '/sek/' -e ' sek ' -e 'sek.dev' .frameworks/marketing/  → 0 matches
rg 'TODO|FIXME|XXX' .frameworks/marketing/                    → 0 matches
rg -Fi 'wp-component-editor' .claude/skills/marketing/SKILL.md → 0 matches
```

Zero project-identifier matches and zero in-flight markers in the portable `.frameworks/marketing/` tree; zero project-identifier matches in the dispatch SKILL. The `docs/README.md` explicitly asserts "no default subject is assumed" and uses only generic `{subject-id}`/`{cycle-id}` placeholders. **Result: PASS — the cross-subject reuse promise is intact.** (Scope note: `.context/marketing/` is by design project state and is exempt; there is no committed `.context/marketing/` tree in this repo in any case.)

### Appendix E — Assumption Validation Log Closure Disposition

Recommended text for the spec's `## Closure Disposition` section (the downstream `mf-final` task writes this into `spec.md`; this appendix is its source):

- **A1 (`--` instance grammar) — Confirmed.** Grounded at mf-4-review (two-surface grammar walk + four seam tests) and reinforced at Phase 8: Scenario (d) observation #1 (live per-instance glob `channel-plan--email-v*.md` matched only the email instance) and Scenario (a) observation #6 (completeness model parsed the instanced filenames and presented repeatables "open for further instances"). Citation is specific, not boilerplate.
- **A2 (17 workshops right-sized) — Confirmed.** Grounded at Phase 3 review (17-definition solo-sequence walk + Tactics-boundary test). Carry forward the first-cycle watch-item: the content-system quartet (`repurposing-engine` + `production-workflow`) flagged as a first-cycle merge candidate.
- **A3 (one shared corpus per repeatable workshop) — Pending, deferred-by-design.** Cannot validate without SEK's first real cycle (needs multi-instance corpus stress); scheduled as a first-cycle reality test in `## Review Triggers`. Not a gap.
- **A4 (commit-per-living-document-interaction acceptable noise) — Pending, deferred-by-design.** Cannot validate without lived commit-noise acceptability across a real month; scheduled as a first-cycle reality test. Not a gap.
- **A5 (pull-based temporal awareness) — Confirmed.** Scenario (a) observation #2 — overdue detection computed purely at invocation time by period-string comparison against `cycle.yaml` cadences + grace-days (2026-04-30 + 7 = 2026-05-07 < pinned 2026-05-20), no daemon/cron/mtime.
- **A6 (cycle-subtree granularity) — Confirmed.** Scenario (a) observations #2 and #6 and Scenario (e) observation #3 — plan/log/calendar/review artefacts stayed cleanly scoped to `cycles/2026/` while registry and corpora stayed cycle-agnostic, and the quarterly decisions fed the next cycle's pre-seed with `check/` staying subject-scoped. (The mf-8-review L1 citation-granularity fix — observations #2 and #6 — landed in this row.)
- **A7 (hard-gate discovery / soft-gate brand) — Confirmed, with scope note.** The hard-gate half (discovery-foundation refusal) is behaviourally demonstrated (Scenario (a) Branch 1 refusal; `capacity-envelope` and `channel-plan` hard `foundation-section` gates passed on the present stubs). The soft-gate half (brand-artefact / discovery-session warn-and-degrade) is confirmed structurally only — no Phase 8 scenario drove a degrade-gracefully session to completion. The row carries this qualification and does not overstate it. Carry forward as a named first-cycle watch-item: drive a soft-gate degrade-gracefully session to completion in SEK's first cycle.

Every A-row's grounding is specific and none is contradicted by the evidence; no A-row is routed to Section 1. The AVL closes honestly with A3/A4 deferred-by-design and A7 scope-noted — this is the correct closure disposition and does not paper over the non-closing rows.

---

## Recommendation: REQUEST_CHANGES

The spec is coherent and complete as a whole. End-to-end data flow is intact across the cyclical loop; the six canonical schemas hold byte-parity across every touchpoint (Appendix B, all five sub-checks PASS); the shared runner carries zero conditional branching; the portable tree leaks no project or subject identifier (Appendix D); all eight phase reviews are present with every finding remediated and zero open coordination notes; all ten Acceptance Criteria re-affirm as MET (Appendix C); and the AVL closes honestly with A3/A4 legitimately Pending as scheduled first-cycle reality tests (Appendix E). There is no schema-parity drift, no architectural problem, no missing capability, and no portability residue — none of the BLOCK conditions is present.

REQUEST_CHANGES is recommended solely to land a tightly-scoped, mechanical review-fix pass for the two housekeeping items that were explicitly routed to this closure review, plus the one Low code finding:

1. **Section 1 L1** — add `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` to `init-subject`'s frontmatter to match its ten sibling routes (functional impact nil; consistency only).
2. **Section 2** — correct `.context/praxis/lessons/out-of-scope-validation.md` weight from 4 to 5 to reconcile with the canonical index value (a lessons-governance metadata edit review-fix applies inline).
3. **Section 3** — no template edit required; the two Phase-8-routed template notes (`ls`→`eza` mtime; "Read spec.md before first AVL Edit") are dispositioned as no-change because existing codifications already cover them. Recommendations 1–3 in Section 3 are catalogue-improvement suggestions for future specs, not blockers for this closure.

All three items are trivial, non-controversial edits within their edit boundaries; none touches the schema surface, the runner body, or any AC. Once review-fix lands items 1 and 2, closure proceeds — `mf-final` advances the spec from `active.yaml` to `completed.yaml`, archives the folder, and writes the `## Closure Disposition` section from Appendix E.
