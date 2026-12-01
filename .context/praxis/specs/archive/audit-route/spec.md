# Feature: Praxis `audit` Route

## Problem Statement

Praxis has authoring routes (`create-spec`, `create-plan`, `create-tasks`, `create-next-task`), execution routes (`work-next`, `run-e2e`), maintenance routes (`manage-tasks`, `manage-progress`, `compact-lessons`, `review-progress`), and reflection routes (`pause`, `review-spec`). It does not have a route for periodically auditing a project's codebase and surfacing structural, quality, and convention findings — the kind of full deep audit a developer runs every few specs to take stock of accumulated debt, drift, and patterns worth promoting into lessons or templates.

The gap matters because the codebase the framework generates accumulates issues that no individual task or phase review can catch on its own: stale comments, premature abstractions, dead exports, inconsistent patterns across folders, drift between architecture diagrams and code, lessons codified into the corpus that have started being violated. A user can do this by hand, but at the scale of a project like this one (~32 field types, 7+ context providers, dual-plugin architecture, four diagram surfaces, 53 lessons), manual auditing is slow and partial.

The audit route fills that gap by orchestrating a multi-agent pipeline that reads the codebase area-by-area, applies a catalogue of audit categories (some generic, some project-aware), verifies findings, synthesises them along two axes (per-area vertical and per-category horizontal), and produces a single overview document mirroring praxis's existing phase-review three-section spine — code findings, lesson recommendations, template catalogue recommendations. The user runs this manually every few specs as a deep sense-check; the output feeds backlog-building (fix specs), lessons evolution, and template catalogue evolution.

The route is read-only on source code — it never edits or writes within the project's source tree. All audit output writes to `.context/praxis/audit/{YYYY-MM-DD}-{n}/`.

## Epistemic Humility

### What We Know (HIGH confidence)

- Praxis pipeline patterns transplant directly to the audit's orchestration shape: lean orchestrator that never reads handoff content (verified in `routes/work-next/SKILL.md:592` — *"You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps."*); wave-based parallel dispatch; manifest tracking via `created_from.base / steps / customisations`; handoff-as-shared-memory.
- The composition-diagram catalogue precedent fits the audit-categories shape: per-entry "what it contains / suited for / examples / selection guidance" structure with judgement-first framing. Audit catalogue extends with category-specific fields (deterministic pre-filter, applicability constraints, exemplar findings, do-NOT-flag list).
- The praxis review template's three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is non-negotiable downstream contract; review-fix consumes one report file with three sections, not three sibling files. The audit's overview mirrors this exactly so existing review-fix machinery can consume it.
- The lessons corpus is ~80% checkable by code-reading agents (38% Grep-checkable, 42% Read-checkable, 15% Process-only, 5% Project-historical based on a 19-lesson sample of the 53-lesson corpus). The `lessons-compliance` audit category is viable but must be explicitly scoped to the checkable subset.
- Seven of eight diagrams in `.context/praxis/diagrams/` are drift-checkable (5 concrete-checkable naming specific files/functions/control-flow; 2 pattern-checkable). The `diagram-drift` audit category is viable for `status: implemented` diagrams only.
- Source code is the single source of truth. Persistent code graphs (CodeQL, Joern, madge caches) introduce a maintenance trap and are explicitly rejected. Deterministic outputs (ripgrep, type-check, lint, AST queries via ts-morph) are scoped to a single audit — computed fresh at the start of each run, written into that audit's folder, and consumed by later agents in the same run. They are not carried forward to the next audit; each new audit recomputes its own baseline. Code remains the source of truth across runs; no second source of truth accumulates.
- Read-only-on-source is invariant: the audit reads the codebase, writes only inside `.context/praxis/audit/{date}-{n}/`. This dramatically simplifies the failure model — no transactional semantics, no rollback, no source-tree restoration.
- Output location is `.context/praxis/audit/{YYYY-MM-DD}-{n}/` with `{n}` as a same-day sequence suffix; audit folders are git-tracked by default so historical audits are inspectable and comparable across runs.

### What We're Assuming (MEDIUM confidence)

- The verifier role (separate from finder) meaningfully improves precision over self-reported confidence. Prior art (RepoAudit's validator role, Cloudflare's coordinator step, CritiCal's critique-based calibration) supports this; needs validation against this codebase to confirm the cost-benefit holds at our scale.
- Strict sequential waves (no pipelining within waves; agents within a wave run in parallel) are fast enough at v1 scale. Will be measured during reality-test phases; pipelining is a v2 enhancement if v1 proves slow.
- 14 starter categories is the right initial size. May compress further or expand based on practice; the catalogue is designed to grow through audit-fix recommendations the same way the composition-diagram grows.
- The default-on synthesis-review gate (between vertical/horizontal synthesis and overview) is worth its overhead. Compounding errors across phases have no other correction mechanism. May demote to optional in v2 if it consistently rubber-stamps in practice.
- The deterministic-pre-filter pattern delivers signal-to-noise gains at this codebase as it does in Semgrep's hybrid (61% precision hybrid vs 22% LLM-only) and IRIS's CodeQL+LLM pipeline. Assumption inherits from prior art; needs project validation.
- On-disk manifest re-reads scale to dozens-to-hundreds of agent dispatches without orchestrator context bloat. Praxis's existing routes don't hit this volume; the audit will be the first stress test.
- The recon agent can produce a usable plan from the deterministic baseline plus a small sample of source files, without reading the whole codebase. The deterministic baseline (file inventory, type-check, lint, git churn) carries enough structural signal to propose a sensible split.
- Per-area-per-category finder dispatch (e.g., 5 areas × 14 categories = 70 finder agents) parallelises better than per-category dispatch across all areas. Each finder's context stays small; matches Cloudflare's risk-tiered fan-out pattern.
- The audit's lesson-candidates reach a high enough quality bar to be worth promoting into the lessons corpus. A weak lesson-candidate degrades the generator that consumes the corpus; the spec holds the bar high but cannot guarantee it without practice.

### What We Don't Know (Questions to resolve)

- Realistic finding volume per audit on this codebase (50? 500? 5000?). Drives whether synthesis layers need further tiering (per-area-then-cross-area as a fallback) and whether the verifier pass needs sampling rather than per-finding coverage at extreme volumes.
- Whether `lessons-compliance` and `diagram-drift` produce findings worth their dispatch cost in practice. Both are validated as feasible in research, but only running them will reveal whether they pull their weight.
- Whether 14 starter categories overlap or under-cover when run against a real codebase. The set was selected from a 17-item brainstorm by collapsing overlaps and deferring `dependency-bloat` to v2.
- Wall-clock budget for one full audit on this codebase. Strongly affects whether the route feels usable as a periodic sense-check or becomes a once-a-quarter event.
- Whether the synthesis-review gate adds enough signal to justify its overhead, or becomes a rubber-stamp in practice.
- Whether the recon agent's plan-quality holds up when the codebase has unusual structure (multi-language root, generated code areas, vendored directories). The audit's robustness against codebase-shape variance is unproven.
- How well the verifier's deterministic-evidence-checking covers categories that have no clean deterministic check (e.g., `comments`, `error-handling-theater`). For those, verification falls back to a second agent re-reading the same evidence; the agreement-rate value is real but reduces.

### How We'll Learn

Phase 3 ends with a recon-only dry run against this codebase; the test is whether the proposed plan makes sense. Phase 4 ends with a single-area finder + verifier pass; the test is whether noise level is acceptable and whether the deterministic-pre-filter pattern delivers measurable precision gains. Phase 5 ends with a full-codebase audit producing the overview; the test is whether the overview is actionable and whether the volume is manageable. Phase 7's phase-review pass re-reads the assumption-validation log, marks each entry Confirmed / Refined / Invalidated, and proposes spec changes if any assumption broke. After v1 ships and the route runs 2–3 times in real practice (not reality-test), `/review-spec` re-evaluates the design against accumulated experience.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Verifier role meaningfully improves precision over finder-only output | Assumed (medium confidence) | Confirmed | After Phase 4 reality-test (audit-4-2) | Compare verifier-passed findings against finder-raw findings on a single area; assess false-positive reduction qualitatively | Verifier pass added qualitatively distinct signal over raw finder output: true negatives confirmed by re-running pre-filter (barrel-files), findings verified by re-reading cited source lines (error-handling-theater); verifier_notes added rationale explaining evidence re-check and confidence preservation; no contradictions in test but mechanism demonstrated. Contradiction mechanism not exercised in two reality-tests (Phase 4 + Phase 5); mechanism is sound, full validation requires a codebase with stale finder evidence — deferred to post-v1 per § Review Triggers. |
| A2 | Deterministic-pre-filter pattern delivers signal-to-noise gains here as in Semgrep/IRIS | Assumed (medium confidence) | Confirmed | After Phase 4 reality-test (audit-4-2) | Run a category with pre-filter and a category without; compare finding-volume and verifier-pass-rate | Pre-filter (barrel-files): 0 findings from 1 shell command, 0 file reads; no-pre-filter (error-handling-theater): 2 findings from ~7 file reads + ~7 candidate evaluations; deterministic pre-filter reduced workload from O(N) file reads to O(1) shell invocation, demonstrating signal-to-noise gain; verifier-pass-rate: 100% on both categories. Efficiency benefit maximal when pre-filter narrows to a small candidate subset; reality-tests exercised the zero-hit endpoint, not the small-subset endpoint — deferred to post-v1. |
| A3 | 14 starter categories is the right initial size | Assumed (medium confidence) | Confirmed | After Phase 5 reality-test | Inspect overview for under-covered or duplicative categories; propose merges/additions | 14 categories produced findings across all 5 areas with 19 of 20 (area, category) pairs clean and 1 verified finding at low investigation cost. No category felt wrongly assigned or produced noise; no codebase pattern was obviously missed. Starter set adequate for React TypeScript frontend + WordPress PHP plugin project type. |
| A4 | Default-on synthesis-review gate is worth its overhead | Assumed (medium confidence) | Refined | After Phase 5 reality-test and 1–2 real audits | Track whether the gate produces revisions or rubber-stamps; demote to optional if it consistently approves without changes | Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2. Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers. |
| A5 | Recon agent can produce a usable plan from baseline + sample without reading whole codebase | Assumed (medium confidence) | Confirmed | After Phase 3 reality-test (audit-3-3) | Recon executed against baseline + source sample produced a sensible five-area split with category coverage aligned to catalogue constraints; all applicability constraints now satisfied. | Recon proposed five sensibly-scoped areas (react-editor-fields, react-editor-core, php-free-plugin, php-pro-plugin, project-aware) with evidence-backed reasoning; category coverage matched the 14-entry catalogue with all language and applicability constraints respected. |
| A6 | Strict sequential waves are fast enough at v1 scale | Assumed (medium confidence) | Confirmed | After Phase 5 reality-test | Measure wall-clock time for one full audit; assess whether pipelining is worth v2 work | Total wall-clock ~114 min for 5-area, 20-category full-pipeline audit (Phase 0: 1min, Phase 1: 2min, Phase 2: 2min, Phase 3: 49min, Phase 4: 19min, Phase 5: 14min, Phase 6: 14min, Phase 7: 4min, Phase 8: 10min). Falls within 30min–2hr acceptable budget. In-generator execution slower (~5× vs Task-tool-parallel estimated ~25-35min), but both paths acceptable. |
| A7 | On-disk manifest re-reads scale to dozens-to-hundreds of agent dispatches | Assumed (medium confidence) | Confirmed | After Phase 5 reality-test | Inspect orchestrator context-window pressure across the run; confirm no bloat | Final manifest: 388 lines across 55 agent_dispatched entries (1 recon + 20 finders + 20 verifiers + 5 vertical-syntheses + 8 horizontal-syntheses + 1 overview). Orchestrator re-reads at each phase boundary (8 transitions) remained manageable with no context-bloat observed. On-disk manifest approach scales correctly for 5-area audits. |
| A8 | `lessons-compliance` and `diagram-drift` produce findings worth their dispatch cost | Assumed (medium confidence) | Confirmed | After Phase 5 reality-test | Inspect their output against generic-category output; assess unique-finding contribution | lessons-compliance confirmed 11 active lessons correctly implemented project-wide — signal unique to lessons-compliance category (strict-mode-mounted-ref, wp-apifetch-parse-false, etc.). diagram-drift produced project-aware-diagram-drift-1 (only finding in 20-pair audit): Context Provider Hierarchy subgraph missing 5 of 8 actual providers — high-value low-cost finding. Both project-aware categories delivered unique signal worth dispatch cost. |
| A9 | Audit's lesson-candidates reach a high enough quality bar to be worth promoting | Assumed (medium confidence) | Refined | Substrate validated at Phase 5 reality-test; semantic-quality validation deferred to post-v1. | Substrate (overview.md Section 2 lesson-candidates surface) producible by route; semantic quality requires 1–2 real user audits to evaluate. | Audit route's overview agent produces a Section 2 (Lesson Recommendations) surface; 2026-05-12-2's full-codebase audit produced "No new lessons recommended" (clean codebase). Quality-bar evaluation requires lesson-candidates produced against a codebase with surface-able drift — deferred to post-v1 per § Review Triggers ("After 2–3 real audits run by the user in practice"). |
| A10 | Per-area-per-category finder dispatch parallelises better than per-category-across-areas | Assumed (medium confidence) | Confirmed | After Phase 4 reality-test (audit-4-2) | Implementation choice; review whether the agent count is manageable and whether finders complete cleanly | Single-area, 2-category test dispatched 4 agents (2 finders + 2 verifiers) across 2 sequential waves; each wave contained 2 agents well within ~10–20 practical cap; no Task-tool friction; per-area batching confirmed manageable: full 5-area × 5-category plan scales to 5 waves × 5 agents per wave, keeping individual waves tractable. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Catalogue foundation | Author the 14 starter category files at `.frameworks/praxis/routes/audit/categories/{id}.md`, the `index.md` catalogue entry-point with philosophy preamble and per-category one-line table, and explicit checkable-subset scoping for project-aware categories (`lessons-compliance`, `diagram-drift`). Markdown-only deliverable; skill-implementation generator template; lightweight evaluator (markdown-only — no runtime code touched). | planned | - | project-plan.md#phase-1 |
| 2 | Pipeline templates | Author `.context/praxis/templates/base/audit-pipeline.yaml`, six audit-specific generator templates (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`, `audit-overview.md`), the `audit-finding.md` handoff template, and two human-decision-gate templates (`audit-step2-decision.md` and `audit-synthesis-review-decision.md`). Update `templates/composition-diagram.md` to document the new pipeline type and templates with selection guidance. Markdown/YAML only; skill-implementation generator template. | planned | 1 | project-plan.md#phase-2 |
| 3 | Route skeleton + recon + baseline | Author `.frameworks/praxis/routes/audit/SKILL.md` with the full pipeline orchestration prose. Implement Phase 0 (deterministic baseline pass: file inventory, type-check, lint, build, git-churn) and Phase 1 (recon agent dispatch and step-2 human-decision gate) end-to-end. Reality-test: run a recon-only dry run against this codebase, read the proposed plan, validate A5. Skill-implementation generator template; markdown-only with reality-test in evaluator. | planned | 2 | project-plan.md#phase-3 |
| 4 | Finder wave + verifier pass | Implement Phase 3 (finder wave dispatch with parallel per-area-per-category agents, deterministic-pre-filter execution mechanism) and Phase 4 (verifier pass per finder). Reality-test: run a single-area audit on a focused subdirectory, assess noise level and verifier effectiveness, validate A1, A2, A10. Skill-implementation generator template; full-suite evaluator (exercises orchestration code paths). | planned | 3 | project-plan.md#phase-4 |
| 5 | Synthesis layers + overview | Implement Phase 5 (vertical synthesis, per-area), Phase 6 (horizontal synthesis, per-cross-cutting-category), Phase 7 (synthesis-review human gate), Phase 8 (overview agent producing single overview.md with three-section spine). Reality-test: run a full audit on this codebase, read the overview, assess actionability, validate A3, A4, A6, A7, A8. Skill-implementation generator template; full-suite evaluator. | planned | 4 | project-plan.md#phase-5 |
| 6 | Documentation + composition-diagram integration | Document the audit route in `.frameworks/praxis/routes.md` under a new "Audit" section. Add an audit-pipeline section to `templates/composition-diagram.md` covering the six audit generator templates and their selection guidance. Write a getting-started note in the route's SKILL.md covering invocation, scope, and reading the overview. Skill-implementation generator template; markdown-only. | planned | 5 | project-plan.md#phase-6 |
| 7 | Phase review | Holistic review of the route against praxis conventions, three-section spine, lesson capture, and template catalogue updates. Surface findings; the human decides which to fix inline, defer to tasks, or accept. Re-read the assumption-validation log and mark each entry's Current Status. Review pipeline. | planned | 6 | project-plan.md#phase-7 |

## Requirements

The route is invocable through natural language ("run an audit", "audit the codebase", "audit `src/`") and through the `.frameworks/README.md` routing protocol after the user signals praxis as the active framework.

The route accepts an optional scope argument naming directories or globs to constrain recon's investigation. Without it, recon proposes scope from the project root.

The route runs a deterministic baseline pass once at audit start, capturing file inventory, type-check output, lint output, build output, and git-churn metrics into `audit/{date}-{n}/baseline/`. All later agents read from this folder rather than recomputing.

The route loads the catalogue from `.frameworks/praxis/routes/audit/categories/`, dispatches a recon agent that reads the baseline plus a small source sample to propose an audit plan (areas, per-area category sets, per-area cross-cutting flags, effort estimates), and presents the plan via a structured human-decision gate that allows scope adjustment, area splits/merges, and category additions/removals.

The route dispatches per-area-per-category finder agents in parallel waves. Each finder consults its catalogue entry, runs the declared deterministic pre-filter (if any) to produce a candidate set, and judges intent over the candidate set. Finders write structured findings to area-specific handoff files.

The route dispatches a verifier agent per finder. The verifier reads only that finder's findings plus cited evidence, uses deterministic checks where the category supplies them, otherwise re-reads source. Each finding is marked verified, contradicted, or uncertain. Contradicted findings drop; uncertain findings flow forward with reduced confidence.

The route dispatches a vertical-synthesis agent per area (reads area's verified findings across all categories, produces area-level summary) and a horizontal-synthesis agent per cross-cutting category (reads relevant sections from vertical syntheses, never raw findings).

The route presents a synthesis-review human-decision gate before the overview is generated. The gate is default-on for v1.

The route dispatches an overview agent that reads only the synthesis outputs (vertical and horizontal) and produces `overview.md` with three sections matching `phase-review.md`'s spine.

The orchestrator never reads handoff content during dispatch. It verifies handoff existence, extracts metadata from the handoff index, and passes paths forward.

The orchestrator's manifest is on-disk at `audit/{date}-{n}/manifest.yaml` and re-read as needed; in-memory state is bounded to the current wave's dispatch metadata.

Source code is never modified during an audit run. `git status` after a clean run shows changes only inside `.context/praxis/audit/{date}-{n}/`.

The catalogue ships 14 starter categories. Two (`lessons-compliance`, `diagram-drift`) are project-aware first-class entries that explicitly scope to the checkable subset of their respective corpora.

Each catalogue entry declares: id, title, applicability (language-agnostic / project-aware / language-specific / scope-globbed), what it looks for, deterministic pre-filter (or `none`), exemplar good and bad findings, prompt fragment, do-NOT-flag negative-instruction list, and lesson references.

Findings carry a structured format: finding_id, file, line (optional), category, severity (critical/high/medium/low), confidence (high/medium/low), evidence (deterministic results plus cited code plus references searched), what, why, suggested_direction, tags (fix / lesson-candidate / template-candidate), verifier_status, verifier_notes.

Audit folders are git-tracked by default. Users who prefer otherwise can gitignore the path manually; v1 doesn't impose ignore.

## Architecture Overview

The audit pipeline is an instance of praxis's orchestrator-dispatches-agents-via-handoffs pattern, applied at larger fan-out. The orchestrator owns a manifest and dispatches agents in waves; agents read inputs from the audit folder and write outputs back. The orchestrator never reads agent output content — it verifies file existence, reads metadata from the handoff index, and passes paths forward.

The pipeline composes nine phases:

Phase 0 — Deterministic baseline. Run once at audit start. Captures `npm run type-check`, `npm run lint`, `npm run build`, file inventory (find + wc -l grouped by directory and language), git-churn metrics (`git log --since=`, `git log --stat`). Outputs land in `audit/{date}-{n}/baseline/` and are consumed by every later agent in this audit run. The baseline is scoped to a single audit — the next audit recomputes its own baseline rather than reading this one. Code remains the source of truth across runs; no persistent second source of truth accumulates.

Phase 1 — Recon. A single agent reads the deterministic baseline plus a small representative sample of source files, then produces a proposed plan: a YAML structure naming areas (path, suggested category set, cross-cutting flag, effort estimate, reasoning) plus a markdown rendering of the same data for human review.

Phase 2 — Step-2 human-decision gate. Structured-edit interface presenting the markdown rendering as the primary surface, with the YAML tree as canonical form. The human approves, modifies scope, reshapes splits, adds/removes categories, or cancels. The decision writes back to the canonical YAML and is recorded in the manifest.

Phase 3 — Finder wave. For each area in the approved plan, the orchestrator dispatches one finder agent per category in parallel. Finders consult catalogue entries, execute deterministic pre-filters where declared, judge intent over candidate sets, write structured findings to area-specific handoff files.

Phase 4 — Verifier pass. Per finder, a verifier reads that finder's findings plus cited evidence. Verifier prefers deterministic checks (where the category supplies them) and falls back to source re-reading. Outputs replace the finder's raw output as the area's verified findings.

Phase 5 — Vertical synthesis. Per area, a synthesis agent reads the area's verified findings (across all categories) and writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. Surfaces top patterns, structural observations, area-level narrative.

Phase 6 — Horizontal synthesis. Per category that recon flagged as cross-cutting, a synthesis agent reads only that category's relevant sections from each vertical synthesis (never raw findings). Writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`.

Phase 7 — Synthesis-review human-decision gate. Default-on for v1. Human reviews vertical and horizontal synthesis outputs and chooses to proceed, request synthesis revision, or cancel.

Phase 8 — Overview. A single agent reads only the synthesis outputs (vertical and horizontal) and produces `audit/{date}-{n}/overview.md` with three sections mirroring `phase-review.md`: Code Findings (top issues elevated, full enumeration deeper), Lesson Recommendations (patterns suggesting new lessons or weight adjustments to the lessons corpus), Template Catalogue Recommendations (patterns suggesting catalogue additions or modifications).

The catalogue at `.frameworks/praxis/routes/audit/categories/` is a per-file directory plus an `index.md`. The index opens with a judgement-first preamble (mirroring composition-diagram philosophy) and lists categories in a one-line table linking to detail files. Each detail file is self-contained — no inheritance chains. The catalogue grows through audit-fix recommendations (a future workflow shape; v1 does not ship audit-fix as a separate route, but the overview's Section 3 recommendations feed manual catalogue evolution).

### Architecture alternatives considered

A persistent code graph (CodeQL / Joern / madge cache) was rejected: code is the source of truth, graphs drift, maintenance cost is real. Deterministic outputs are scoped to a single audit — computed fresh each run, written to that audit's folder, and not carried forward to the next audit.

A single combined finder + verifier role was rejected: research showed self-reported numerical confidence is unreliable. The verifier-as-separate-role pattern (RepoAudit's validator, Cloudflare's coordinator, CritiCal's critique-based calibration) consistently outperforms self-rating.

Three sibling output files (`fixes.md`, `lessons.md`, `templates.md`) was rejected: review-fix consumes one report file with three sections, not three files. Mirroring phase-review's spine puts the audit on the path of least resistance for downstream consumption.

Pipelining waves (wave 2 starts before wave 1 completes) was rejected for v1: coordination complexity outweighs the wall-clock saving at the design's scale. Revisit if v1 proves slow.

A persistent audit-index that compares against prior audits was rejected for v1: one-shot, no idempotency. Audit folders are timestamped; comparison across runs is manual if wanted. v2 may add comparison.

Generating template files as a third downstream output was rejected: the audit recommends template additions/modifications in Section 3 of the overview the same way phase-review does; the actual template-file authoring happens through review-fix or a dedicated `create-spec`. The audit produces recommendations, not templates.

## Data Models

### Audit manifest (`audit/{date}-{n}/manifest.yaml`)

Tracks the audit's lifecycle, dispatched agents, and gate decisions. On-disk; orchestrator re-reads as needed; in-memory state is bounded to the current wave.

```yaml
audit_id: 2026-05-10-1
created: 2026-05-10T14:00:00Z
scope:
  source: human-supplied | recon-proposed
  argument: "src/" | null    # null when whole-project
  areas:
    - name: react-editor
      path: src/
      categories: [comments, dead-code, premature-abstraction-and-overengineering, ...]
      cross_cutting: true
      effort_estimate: medium
status: in_progress | complete | aborted
phases:
  - phase: 0
    status: complete
    started: ISO8601
    completed: ISO8601
  - phase: 1
    status: complete
    started: ISO8601
    completed: ISO8601
  # ... through phase 8
agents_dispatched:
  - agent_id: recon
    role: recon
    handoff: handoffs/recon-result.md
    status: complete
  - agent_id: finder-react-editor-comments
    role: finder
    area: react-editor
    category: comments
    handoff: areas/react-editor/handoffs/finder-comments.md
    status: complete
  # ... per-finder, per-verifier, per-synthesis
gates:
  - gate: human-decision-step2
    status: approved | revised | cancelled
    timestamp: ISO8601
    decision_path: gates/step2-decision.md
  - gate: synthesis-review
    status: approved | revised | cancelled
    timestamp: ISO8601
    decision_path: gates/synthesis-review.md
```

### Finding format (in finder/verifier handoffs)

Structured finding format used across finder output and verifier output. Verifier output replaces finder output for the area.

```yaml
- finding_id: react-editor-dead-code-1
  file: src/lib/legacyHelper.ts
  line: 42                              # optional, may be range "42-58" or null for cross-file findings
  category: dead-code
  severity: critical | high | medium | low
  confidence: high | medium | low
  evidence:
    deterministic:                      # present when category has a deterministic check
      - tool: ts-prune
        command: "npx ts-prune --project tsconfig.json"
        result: "src/lib/legacyHelper.ts:42:export const unused"
      - tool: ripgrep
        command: "rg 'unusedHelper' src/"
        result: "0 matches"
    cited_code: |
      export const unusedHelper = (x: number) => x * 2;
    references: []                      # callers/usages searched (file:line list)
  what: "Exported `unusedHelper` has no callers in src/ or tests/"
  why: "Dead exports accumulate as scaffold debt; remove or document why retained"
  suggested_direction: "Confirm no external consumers, then remove. If preserved for API stability, add `@internal` JSDoc."
  tags: [fix]                           # subset of: fix, lesson-candidate, template-candidate
  verifier_status: verified | contradicted | uncertain
  verifier_notes: "ts-prune confirms; ripgrep confirms 0 callers in src/ and tests/."
```

### Catalogue entry format (`.frameworks/praxis/routes/audit/categories/{id}.md`)

Each catalogue entry is self-contained. No inheritance chains.

```markdown
---
id: dead-code
title: Dead Code & Unused Exports
applicability: language-agnostic | project-aware | language: ts | scope: "src/**/*.{ts,tsx}"
project_aware: false
---

## What it looks for

[Specific scope and intent]

## Deterministic pre-filter

[Command(s) producing candidate set, or `none` if the category requires direct reading]

## Exemplar findings

- GOOD: [example of a real, well-shaped finding with cited evidence]
- BAD: [example of a noisy/over-flagged finding to avoid]

## Prompt fragment

[Verbatim instructions for the finder agent — what to look for, how to judge, what evidence to cite]

## Do NOT flag

- [Negative-instruction list — explicit anti-noise items]
- [...]

## Lesson references

- `.context/praxis/lessons/{id}.md` — brief reason this lesson informs the category
```

### Catalogue index (`.frameworks/praxis/routes/audit/categories/index.md`)

Opens with a judgement-first philosophy preamble (mirroring composition-diagram). Lists categories in a one-line table linking to detail files. Columns: id, title, applicability, has-pre-filter (yes/no), project-aware (yes/no).

### Starter category set (14 entries)

Project-aware first-class:
1. `lessons-compliance` — Audits source against the checkable subset of `.context/praxis/lessons/`
2. `diagram-drift` — Audits source against `.context/praxis/diagrams/` entries with `status: implemented`

Deterministic-pre-filter strong:
3. `subprocess-injection` — Pre-filter: `rg -F 'exec(' && rg -F 'shell:true'`
4. `barrel-files` — Pre-filter: `glob '**/index.{ts,tsx}'` plus re-export-only pattern check
5. `dead-code` — Pre-filter: `npx ts-prune` plus `tsc --noUnusedLocals`
6. `premature-abstraction-and-overengineering` — Pre-filter: AST query for "interface with one impl", "factory of one", "generic used in one place"
7. `inconsistent-patterns` — Pre-filter: file-grouped grep for repeated structural patterns (error handling, async, naming)

Read-checkable:
8. `comments` — Stale, redundant, or describing decisions no longer relevant
9. `error-handling-theater` — Swallowed errors, log-and-rethrow, generic handlers
10. `test-quality` — Tests passing without meaningful assertions, mock-of-mock tests, happy-path-only coverage
11. `documentation-code-mismatch` — READMEs/docs describing earlier versions

Boundary-focused:
12. `entry-point-audit` — Public APIs, route handlers, CLI commands — places where contracts matter most
13. `boundary-contract-drift` — Types and interfaces that have grown incoherent
14. `config-and-environment` — Scattered config, magic values, environment assumptions

Categories deferred to v2: `dependency-bloat`, `security-ish-concerns` (subsumed under entry-point-audit + config-and-environment for v1), explicit `refactor-opportunities` (implicit across other categories).

## Testing Strategy

The audit route is praxis infrastructure; validation runs as part of each implementation phase's reality-test step, not as a separate test suite.

Unit-test surface is small and focused on schema validity: the manifest YAML is schema-validatable, the finding format is schema-validatable, the orchestrator's path-passing logic is testable in isolation. These get unit tests in Phase 4 alongside the orchestrator implementation.

Reality-test runs are the primary validation mechanism:
- Phase 3 ends with a recon-only dry run against this codebase. The test is whether the recon agent's proposed plan makes structural sense (areas correctly scoped, categories sensibly assigned, reasoning legible).
- Phase 4 ends with a single-area audit (one focused subdirectory, all 14 categories applied). The test is whether the verifier-pass meaningfully reduces false positives compared to finder-raw output, and whether the deterministic-pre-filter pattern delivers measurable precision gains.
- Phase 5 ends with a full audit on this codebase. The test is whether the overview's three sections are actionable, whether lesson-candidates clear the quality bar, whether wall-clock time is reasonable, whether the synthesis-review gate catches anything worth catching.
- Phase 7 (phase-review) re-reads the assumption-validation log and marks each Confirmed / Refined / Invalidated based on accumulated reality-test evidence.

Browser testing is not applicable — the audit is a CLI/agent route with no UI surface.

After v1 ships, real-world usage (audits run by the user against this and future projects) accumulates evidence that the next `/review-spec` pass evaluates. v1's `Review Triggers` section names this explicitly.

## Acceptance Criteria

The route is invocable via natural language and dispatches without errors against this codebase.

A clean run produces `audit/{YYYY-MM-DD}-{n}/` containing: a populated `baseline/` from Phase 0; a `recon-plan.yaml` and rendered markdown from Phase 1; a `gates/step2-decision.md` recording the human's step-2 choices; per-area handoff folders containing finder + verifier outputs (verifier output is the area's authoritative findings); `syntheses/vertical/{area}.md` files; `syntheses/horizontal/{category}.md` files for cross-cutting categories; a `gates/synthesis-review.md` recording the human's synthesis-review choices; a final `overview.md` with three sections.

The catalogue ships 14 starter categories with `lessons-compliance` and `diagram-drift` as project-aware first-class entries. Each entry has all required fields populated (frontmatter, what it looks for, pre-filter declaration, exemplars, prompt fragment, do-NOT-flag list, lesson references).

The orchestrator never reads handoff content during dispatch (verifiable by inspecting `.frameworks/praxis/routes/audit/SKILL.md` prose for the discipline statement and by inspecting the orchestration code paths for handoff-content reads).

Source code is never modified during an audit run. Verified by `git status` showing no modifications outside `.context/praxis/audit/{date}-{n}/`.

The deterministic-baseline pass produces real outputs from this project's `npm run type-check`, `npm run lint`, `npm run build`, and `git log` commands. Findings reference the baseline rather than recomputing.

The overview's three sections parse correctly against the existing review-fix template's section parser. Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations.

Both human-decision gates (step 2 and synthesis-review) present structured-decision interfaces (not freeform chat); each produces a recorded decision in the manifest.

The verifier role is dispatched per finder; contradicted findings are dropped before they reach synthesis. Verifier output replaces finder raw output as the area's authoritative findings.

Vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs (not raw findings). The map-then-map-then-reduce shape is preserved.

`composition-diagram.md` is updated in Phase 6 to document the new audit-pipeline type and the six audit generator templates.

`.frameworks/praxis/routes.md` includes a new "Audit" section documenting the route under Phase 7.

## Review Triggers

After Phase 1 ships (catalogue + index): reality-test by reading the catalogue and the index, assessing whether category coverage matches intent.

After Phase 3 ships (route skeleton + recon + baseline): recon-only dry run against this codebase; assess whether the proposed plan makes sense; validate A5.

After Phase 4 ships (finder + verifier): single-area audit on a focused subdirectory; assess noise level and verifier effectiveness; validate A1, A2, A10.

After Phase 5 ships (full pipeline): full-codebase audit; assess overview actionability, volume manageability, gate value, wall-clock; validate A3, A4, A6, A7, A8.

Phase 7's phase-review pass: re-read the assumption-validation log; mark each Confirmed / Refined / Invalidated; propose spec changes if any assumption broke.

After 2–3 real audits run by the user in practice (post-v1): `/review-spec` re-evaluates the design; assess A9 and any other assumption that needs production-usage evidence.

When 3+ tasks deviate from plan, when 2+ assumption-log entries are Invalidated, or when the user requests a review.
