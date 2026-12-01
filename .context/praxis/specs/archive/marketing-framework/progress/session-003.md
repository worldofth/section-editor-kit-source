## Session 3 - 2026-07-20T13:05:00Z DEVIATION SESSION

### Task: mf-1-3 - init route SKILL — scaffold .context/marketing/ with inline canonical schema templates + recursive copy ops

**Status**: passed
**Complexity**: 4hr -> actual: in line with estimate (single-session authoring, iteration 1 clean pass)

### What was done

- Authored the single deliverable `.frameworks/marketing/routes/init/SKILL.md` (934 lines, new file) — the marketing framework's project-scoped, subject-agnostic `init` route and the canonical-schema authorship point for the whole spec.
- Followed the brand donor's four-step anatomy (`.frameworks/brand/routes/init/SKILL.md`): Step 1 Pre-Flight Idempotence Check, Step 2 Create Directories (seven directories), Step 3 fourteen inline `### File N of 14` scaffold blocks plus three recursive copy operations, Step 4 Verification and Success Report; closed with the mandated `## Boundaries` and `## What This Route Does NOT Do` sections.
- The fourteen inline files land exactly at the schema map's prescribed set: File 1 `frameworks/index.yaml` (17-entry registry, six categories at counts 5/4/1/4/1/2, `repeatable: true` on exactly `channel-plan`/`campaign-plan`), Files 2–13 the twelve `templates/` files (framework-detail, session, category-synthesis, questions-index, question-detail, calendar-piece, log, review-monthly, review-quarterly, cycle, kpis, plan), File 14 `config/preferences.yaml`.
- The evaluator (iteration 1) ran Phases S, P, Po, Cross-Source Schema Parity, A (two-pass acceptance audit), E (completeness-contract enumeration against the live spec, independently re-derived), and Q, returning `verdict: pass` with zero blocking findings — only two non-blocking prose-completeness observations (illustrative deferral lists omitting `syntheses/` and `check/{date}-{slug}.md` by name, both already covered by their governing blanket statements) and one process observation about a grep-scope ambiguity in the task prompt's own registry sub-check (not a defect in the deliverable).
- No route execution: `.context/marketing/` does not exist and was not created (idempotence-only refusal path is described, not exercised). No sibling deliverables (`.frameworks/marketing/routes.md`, `docs/README.md`, `references/communication-style.md`, `templates/categories/`) were touched. No git commands were run by the generator or evaluator.

### Deviations from Plan

**Expected approach:**
The project plan's Deviation Budget named mf-1-3's inline-file count as a pre-identified likely deviation site: "mf-1-3's inline-file count may shift as the Data Models section meets authoring reality." The 14-file inventory from the schema map was treated as provisional going in.

**Reality required:**
The file count landed at exactly 14 — the pre-identified deviation site did not move. What did shift, within the fixed 14-file/17-entry envelope, were three content-level adaptations from strict brand-parity:

1. **`questions-index.yaml` (File 5) keys hyphenated.** The brand donor uses underscored `framework_id`, `framework_category`, `coverage_lenses`; Requirement 11 mandates hyphenated YAML keys throughout marketing, so the generator authored `framework-id`, `framework-category`, `coverage-lenses` instead, confirmed via a zero-hit anti-grep for the underscored forms.
2. **`config/preferences.yaml` (File 14) keys re-based for marketing.** The donor's fourth key `logic-treatment-prompt-style` names a mechanism marketing replaced (assumption tags, not logic/treatment tags). The generator dropped it and added `capacity-adversary-posture` (strict|advisory) and `default-horizon-months` (6|12), keeping the three donor keys that transfer cleanly, yielding five top-level keys instead of four.
3. **Framework ids beyond `channel-plan`/`campaign-plan` are a Phase-1 proposal.** The registry's non-anchored 13 of 17 ids are recorded as provisional in File 1's maintenance-note comment, naming mf-2-1/mf-3-1 as authoritative for final id selection within the fixed counts, with a same-task backport contract if they rename.

**Why the deviation:**
- Requirement 11's hyphenation convention is a stronger, spec-level rule than brand donor parity — the donor predates the convention.
- The donor's fourth preferences key names a mechanism (logic/treatment tagging) that does not exist in marketing's session-appendix schema (assumption tags replaced it); naming it verbatim would have both been inapt and tripped the evaluator's own zero-hit grep for the replaced key.
- The registry's ids beyond the two spec-fixed repeatable ids and the four spec-anchored workshop ids (market-landscape-scan, capacity-envelope, kpi-definition, measurement-setup) were never specified at the identifier level by the spec or schema map — only the six category ids, the six per-category counts, and the two repeatable flags are canonical. Naming the remaining ids was necessarily an authoring proposal, not a deviation from a specified value.

**What assumption was wrong:**
None of the three adaptations reflect a wrong assumption in the plan — they are the plan's own pre-approved authoring latitude (registry id proposals) and straightforward applications of a spec convention (Requirement 11 hyphenation) that simply post-dates the donor file. The pre-identified deviation site (file count) held exactly, meaning the schema map's Data Models section was accurately sized against authoring reality on the first pass.

**What this teaches us:**
- The plan's practice of naming a likely-deviation site in advance (file count) correctly triaged risk: that site held, while the deviations that did occur were of a different, lower-risk shape (spec-convention application and pre-approved id-proposal latitude) that the Deviation Budget's "planner-anticipated inventory refinement" framing anticipates.
- Registry-id proposals within fixed counts are a recurring pattern for canonical-schema-authorship tasks: the task prompt's own framing guidance ("Registry-id proposals within the fixed counts are NOT deviations — they are in-task authoring scope") held up under actual execution and should be trusted as-is for mf-2-1/mf-3-1's eventual backport work.

**Impact on remaining tasks:**
- mf-2-1 and mf-3-1 inherit an explicit backport contract: any framework-id rename they make must be backported to File 1's registry in the same task, per the maintenance-note comment now on disk.
- No spec.md or plan.md edit is required — the Deviation Budget's language ("may shift") already accommodates the "did not shift" outcome without needing correction, and the three content adaptations are within the plan's existing "authoring latitude" framing, not a plan violation.

### Disposition Shifts

**Reinforced patterns:**
- The brand-donor-adaptation pattern (four-step anatomy, idempotence-only refusal, recursive-copy-at-bootstrap, File-N-of-M inline block shape) transferred cleanly to a ~1.75x larger template surface (14 files vs. the donor's 8) without structural strain — line-count density per file block was comparable or tighter.
- The `cross-source-schema-parity` discipline (confirmatory self-grep before publishing) caught nothing wrong in this pass, but the evaluator's independent Phase E completeness-contract enumeration (re-derived from the live spec, not seeded from the schema map or handoff) corroborated every claim with zero contradictions — the discipline is validated as sufficient, not merely followed.

**Challenged patterns:**
- None. No structural or schema assumption was challenged by this task's evidence.

**New patterns emerged:**
- The "pre-identified likely deviation site names a probability, not a certainty" framing worked as intended: the plan flagged file-count risk, execution resolved it cleanly, and the deviations that did surface were pre-classified by the task prompt's own framing guidance (hyphenation-convention application, id-proposal latitude) rather than needing ad hoc classification at documentation time.

### Validations

- Type-check: N/A — markdown-only deliverable (praxis-framework SKILL authoring, no source code under `src/`, `site/`, or `cli/`)
- Lint: N/A — markdown-only deliverable
- Tests: N/A — markdown-only deliverable
- Build: N/A — markdown-only deliverable

`validations: []` on the mf-1-3 task entry is correct per project convention (`.context/praxis/config/commands.json`'s canonical commands target TypeScript/PHP source, none apply to praxis-framework markdown infrastructure). Structural, pattern-parity, portability, schema-parity, acceptance-audit, completeness-contract, and qualitative review were all handled by the markdown-only evaluator variant's Phases S/P/Po/A/E/Q, all returning pass with zero blocking findings.

### Assumption Validation Log Audit

The spec's Assumption Validation Log (`.context/praxis/specs/marketing-framework/spec.md`, lines 49–61) contains seven rows, A1–A7, all at `Assumed (medium confidence)` / `Pending` prior to this session. mf-1-3 authors the canonical schemas that A1 (`--` instance grammar) and A6 (cycle subtree granularity) will later be tested against, but authoring a template is not validating an assumption against real use — it is building the surface the assumption will later be exercised through.

**No row closes at this phase.** Walked all seven:
- **A1** (instance grammar) — File 3's H1 and File 4's session-citation line both carry the `{framework-id}[--{instance-id}]-v{n}.md` grammar literally, and File 1's registry flags exactly `channel-plan`/`campaign-plan` as `repeatable: true` (the only ids the grammar's optional segment applies to). This is the grammar's first inline appearance, not its first parse — A1 is first exercised by Phase 4's completeness-model prose and orchestrator re-entry-glob logic (mf-4-1), which this task's schemas exist to serve. Remains Pending.
- **A2** (17 workshops right-sized) — the registry's `total_frameworks: 17` and 5/4/1/4/1/2 counts are recorded per the schema map, but rightsizing is a usage-scale judgment, not a template-authoring one. Review trigger is explicitly Phase 3 (mf-3-review), per the spec's own Risk Assessment. Remains Pending.
- **A3** (shared question corpus per repeatable workshop) — File 5's comment notes the shared-corpus-per-repeatable-framework rule, but no corpus exists yet (Files 2, 3 of the `.frameworks/marketing/templates/` tree are populated in Phase 2/3, not here). Remains Pending.
- **A4** (commit-per-living-document-interaction noise) — no living-document route (`log`, `review`) exists yet; this task ships only the templates those routes will later write against. Remains Pending.
- **A5** (pull-based temporal awareness sufficiency) — the orchestrator this assumption concerns (mf-4-1) is unbuilt. `cycle.yaml`'s cadence/grace-days shape (File 7) is the data the orchestrator will read, not the orchestrator itself. Remains Pending.
- **A6** (cycle subtree granularity: plan/calendar/logs/reviews cycle-scoped, check subject-scoped, corpus framework-scoped) — the granularity is realised structurally in this task's directory tree and File 7/9/10/11/12/13 shapes, but "is the right cut" is a usage-fit question the spec names as tested by real cycle use, not by schema authorship. First exercised in Phase 6 (`new-cycle`, `synthesise-plan`) and validated behaviourally in Phase 8. Remains Pending.
- **A7** (hard-gate discovery / soft-gate brand posture) — File 2's `## Consumes` section states the hard/soft gate posture and the three citation prefixes in prose, but no route in this task actually performs a gate check (`init` is subject-agnostic and gates on nothing but its own idempotence). The gate logic itself lands in `init-subject` (mf-1-4) and the per-framework definitions (mf-2-1/mf-3-1). Remains Pending.

No spec.md edit was made or is warranted — `git diff -- .context/praxis/specs/marketing-framework/spec.md` returns empty output, confirmed. All seven rows remain at their pre-task disposition; the task's contribution is exclusively to the schema surface those rows will later be validated against, consistent with the "no row closes this phase" expectation the documentation prompt names.

### Issues encountered and fixed

None. The evaluator's iteration-1 pass returned `verdict: pass` with zero blocking findings on first read — a clean single-iteration closure. The two non-blocking prose-completeness observations (illustrative deferral-list omissions for `syntheses/` and `check/{date}-{slug}.md`, both already covered by governing blanket statements) and the one process observation (grep-scope ambiguity in the task prompt's own registry sub-check phrasing, not a deliverable defect) required no fix — neither is a structural or schema-parity gap.

### Learnings

- Pattern discovered: a brand-donor structural skeleton scales to a ~1.75x larger inline-template surface (8→14 files) without needing new anatomy — the same four-step spine, File-N-of-M block shape, and idempotence-refusal prose all transferred verbatim in form.
- Gotcha found: none surfaced. The task's own pre-emptive anti-grep discipline (running the evaluator's expected zero-hit checks before publishing the handoff) meant the evaluator's independent greps corroborated rather than discovered.
- Integration point: File 1's maintenance-note comment is the load-bearing interface contract for mf-2-1/mf-3-1 — any framework-id rename they make during Categories 1–6 authoring must backport to this file in the same task, per the cross-source-schema-parity discipline.

### Lessons Applied

`cross-source-schema-parity` (weight 5) — applied. The generator walked the spec's parity table identifier-by-identifier (six category ids, six appendix keys in fixed order, three provenance prefixes, cycle.yaml grace-days, kpis enums, calendar status enum, review section set, session filename grammar, plan.md's seven sections) and ran a confirmatory self-grep for each before publishing, including an underscored-variant anti-grep returning zero hits. The evaluator's independent Cross-Source Schema Parity phase re-ran the same identifier set from the live spec (not seeded from the handoff) and found zero divergence.

`three-layered-portability-discipline` (weight 3) — applied. Layer 1 (neutral placeholders only — `{subject-id}`, `{cycle-id}`, `{framework-id}`, etc., and generic channel words like newsletter/blog/linkedin); Layer 2 (the brand donor as structural/register source, no read of `.context/marketing/` which does not exist, no SEK-artefact content read); Layer 3 (confirmatory portability anti-grep returning zero hits). The evaluator's Phase Po ran the same three anti-pattern greps (project name/domain, `\bsek\b`, and tooling/CLI terms) independently against `.frameworks/marketing/routes/`, also returning zero hits.

`two-pass-acceptance-audit` (weight 3) — applied. The generator's Acceptance Reasoning carries 16 enumerable sub-blocks (one per inline file plus directory-step and copy-ops sections), each naming a criterion, a verification anchor, and exact on-disk facts, re-grepped before publishing. The evaluator's Phase A independently re-read the SKILL's File blocks (not via the handoff) and structurally verified every Pass-1 claim, finding zero contradictions — the two-pass discipline held on both sides of the generator/evaluator boundary, not just within the generator's own handoff.

Universal lessons cross-checked against the universal set (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`): none apply as load-bearing here beyond `agent-git-discipline`, which the generator and evaluator both satisfied passively (no git commands run by either step, confirmed by the evaluator's `git status --porcelain` check scoping edits to exactly the new SKILL file and its own handoff artefacts). `test-failures-never-out-of-scope` and `fix-all-errors` do not apply — there is no test/lint/build surface for a markdown-only deliverable. `premature-abstraction` does not apply — no code abstraction was authored. `out-of-scope-validation` does not apply — validations array is `[]` by design, confirmed correct rather than silently accepted.

### Next action

- Dispatch mf-1-4 (init-subject route SKILL — subject skeleton with discovery-foundation hard gate), the only pending task whose sole dependency (mf-1-3) is now satisfied.
- No plan/spec review is required before mf-1-4 — the Deviation Budget's pre-identified file-count risk resolved cleanly and no AVL row transitioned, so no contemplative-pause trigger fired.

---
