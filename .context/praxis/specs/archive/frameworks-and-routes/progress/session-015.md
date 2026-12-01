# Session 015 — Phase 7 Documentation — frameworks/README.md and CLAUDE.md Rewrite

**Status**: Passed (PASS verdict with no deviations)

**Date**: 2026-04-22

## Summary

Phase 7 documentation step closed out the frameworks/README.md and CLAUDE.md authoring task. The generator produced two markdown deliverables that establish the routing protocol for fresh Claude sessions to navigate the praxis framework: `frameworks/README.md` (a 45-line framework registry and routing protocol guide) and `.claude/CLAUDE.md` (a 20-line pointer file rewritten in place to delegate framework knowledge while preserving project-specific tool configuration). The evaluator ran a four-phase structural audit (file presence, content audit, path-correctness sweep, cold-read traversal) and returned a PASS verdict with one cosmetic finding (internal prompt inconsistency, not a content defect). This documentation step registers the completion, updates the task status index to mark far-7-1 as passed and set next_task to far-7-review, and records the session with acceptance-criteria lesson applied.

## Deliverables Produced

**`frameworks/README.md`** — A new top-level framework registry created at `/data/projects/wp-component-editor/frameworks/README.md` (45 lines). The file consists of an opening paragraph distinguishing `frameworks/`, `.claude/`, and `context/` directories by their roles, a Framework Registry section introducing `praxis` as the sole currently-active framework with a pointer to `praxis/routes.md`, a Routing Protocol section implementing a four-case disambiguation block covering framework-signal-present-operation-present (traverse chain), framework-signal-only (read routes.md then ask), operation-signal-only (ask clarifying question), and no-signal-case (do nothing framework-specific), a representative route reference to `praxis/routes/init/SKILL.md` demonstrating terminal-route shape, an explicit lazy-loading contract forbidding pre-load of route files or framework indexes, and a Framework and Context Convention section explaining the portable-framework / project-local-context pairing and the `init`-route idempotency principle.

**`.claude/CLAUDE.md`** — Rewritten in place at `/data/projects/wp-component-editor/.claude/CLAUDE.md` (20 lines). The file retains the project identifier ("WP Component Editor") and one-sentence project description verbatim from the original 12-line file, retains the Tools section (rg/rp alias note and `rg -g '*.ext'` / `rg -F` guidance) verbatim, restructures the three bundled path pointers from a single inline sentence into a structured `## Project Pointers` section with all three paths rewritten to their Phase 6 destinations (`context/praxis/config/commands.json`, `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`), adds a new `## Frameworks` section with a one-paragraph pointer to `frameworks/README.md` directing the reader to understand the routing protocol before invoking framework operations, and adds a two-sentence harness-content note clarifying that `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` remain in `.claude/` as harness-level infrastructure.

## Evaluator Verdict and Audit Results

The evaluator returned PASS on all four audit phases:

**Phase A: File Presence** — Both files are present and non-empty at their expected paths (`frameworks/README.md` successfully read, `.claude/CLAUDE.md` present at its canonical Claude Code auto-load location).

**Phase B: Content Audit** — The evaluator confirmed structural completeness of `frameworks/README.md` (opening paragraph present with clear distinction of three directory roles, Framework Registry section with `praxis` entry including relative markdown link to `praxis/routes.md`, Routing Protocol section with all four cases explicitly addressed in multi-sentence prose, operation-only case including verbatim clarifying-question template, representative route reference to `praxis/routes/init/SKILL.md`, lazy-loading contract, Framework/Context Convention section). The evaluator confirmed `.claude/CLAUDE.md` preservation of project identifier and description, verbatim preservation of Tools section, rewritten path pointers to all three `context/praxis/...` locations, added Frameworks section with unambiguous delegation to `frameworks/README.md`, added harness-content note with both `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` named with explanations.

**Phase C: Path-Correctness Sweep** — The evaluator performed negative sweeps (zero hits expected for old `.claude/...` path forms) and positive sweeps (at least one hit expected for new `context/praxis/...` forms). All three original path patterns (`.claude/config/commands.json`, `.claude/specs/active.yaml`, `.claude/specs/completed.yaml`) returned zero hits. All three new path patterns returned at least one hit each. A canonical broad sweep searching for stale `.claude/` references in `frameworks/README.md` and `.claude/CLAUDE.md` returned one hit on the harness-content carve-out line (`.claude/skills/agent-browser/` in Project Pointers), which the evaluator correctly exempted per the prompt's explicit carve-out. One cosmetic note: the evaluator's grep command testing for `frameworks/praxis/routes.md` (full-path form) returned no hits because the README uses the relative form `praxis/routes.md` (a correct relative path from within `frameworks/`, rendered as markdown link). The evaluator correctly noted this is an internal prompt inconsistency (B.2 accepts relative paths; B.3's grep tests for the full-path string only), not a navigability defect.

**Phase D: Cold-Read Traversal** — The evaluator validated four prompts simulating fresh-session behavior: (1) "Let's create a spec using praxis" — unambiguous traversal without asking, chain resolves to `praxis/routes/create-spec/SKILL.md`, PASS; (2) "Plan this" — correctly handled as operation-signal-only case, protocol explicitly directs clarifying question rather than guessing, PASS; (3) "What does this codebase do?" — correctly identified as no-signal case, protocol explicitly forbids framework invocation, PASS; (4) "Use praxis" — correctly handled as framework-signal-only case, protocol directs read of `praxis/routes.md` then ask which operation, PASS. All four prompts traverse with unambiguous prose; no cold-read Claude is left in uncertainty.

## Acceptance Criteria Coverage (Per Evaluator Pass 2 Audit)

The evaluator performed a two-pass acceptance audit. Pass 1 verified the generator handoff's Acceptance Reasoning section; Pass 2 independently re-read the files to confirm each claim:

**Criterion 1 — `frameworks/README.md` teaches routing protocol clearly** — The evaluator verified the Routing Protocol section at lines 15–38 contains all four cases with explicit action instructions per case. The operation-only case (line 34) includes the verbatim clarifying-question template. The opening paragraph (lines 15–17) establishes the lazy-loading premise. The numbered four-hop chain (lines 19–24) makes the chain's shape explicit. The representative-route pointer to `praxis/routes/init/SKILL.md` (line 26) shows terminal-route shape. The lazy-loading contract (line 26) forbids pre-loading. The "when in doubt, default to asking" closing line (line 38) codifies the asking-is-cheap principle. Criterion satisfied; claim holds.

**Criterion 2 — `.claude/CLAUDE.md` rewritten with new pointers and retains project-specific content** — The evaluator verified the `## Frameworks` section (lines 5–7) contains the pointer sentence directing the reader to `frameworks/README.md`. The `## Project Pointers` section (lines 9–13) carries all three path rewrites to `context/praxis/...` locations. The `### Tools` section (lines 15–19) retains rg/rp alias text and `rg -g '*.ext'` / `rg -F` guidance verbatim. The project identifier (line 1) and description (line 3) are preserved verbatim. The harness-content note (lines 13–14, adjacent to Project Pointers) names both `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` with explanations. Criterion satisfied; all claims hold.

**Criterion 3 — Cold-read routing chain functions end-to-end** — The evaluator confirmed the chain's four hops: (1) `.claude/CLAUDE.md` auto-loaded, (2) `## Frameworks` section points to `frameworks/README.md`, (3) Framework Registry `### praxis` entry names the framework and points to `praxis/routes.md`, (4) Routing Protocol Case 1 (framework+operation present) provides explicit traversal instructions landing at `praxis/routes/create-spec/SKILL.md`. The chain structure is present and correctly sequenced. Phase 8 will exercise the end-to-end chain; Phase 7 produces the prose that makes it work. Criterion satisfied; claim holds.

**Criterion 4 — Original `.claude/` content not deleted** — The tick-and-skip treatment applies: this criterion does not apply to far-7-1's work surface. The task scope is strictly (a) create `frameworks/README.md` and (b) rewrite `.claude/CLAUDE.md` in place. CLAUDE.md remains at its original path per Claude Code auto-load requirement; its contents were rewritten but the file was not deleted or moved. Criterion noted and scope confirmed; no deletion occurred.

## Files Touched

| File | Operation | Status | Notes |
|---|---|---|---|
| `frameworks/README.md` | Created | Present | 45 lines. Framework registry, routing protocol, framework/context convention. |
| `.claude/CLAUDE.md` | Rewritten in place | Present | 20 lines. Retains project identifier and description; rewritten path pointers; added Frameworks section; added harness-content note. File remains at canonical Claude Code auto-load path. |

## Lessons Applied

**acceptance-criteria** — Applied. The task's prescribed lesson `acceptance-criteria` (weight 4) was applied by the generator. The Acceptance Reasoning section of the generator handoff maps each of four acceptance criteria to specific file sections/lines and justifies each claim with concrete evidence. The operation-signal-only case in the routing protocol exemplifies the lesson: rather than treating that case as "handle it somehow", the generator produced a concrete verbatim clarifying-question template and an explicit rationale for asking vs guessing. The tick-and-skip treatment of Criterion 4 also came from the lesson: rather than silently omitting a criterion the task surface does not touch, the generator confirmed explicitly why it does not apply. The handoff's Acceptance Reasoning section is structured to anticipate the two-pass audit the evaluator ran; each claim names specific file/section anchors the evaluator could independently re-read. Lesson influence: substantive.

## Process Observations

**Clean three-stage pipeline** — Generator produced two markdown deliverables with no implementation friction; evaluator ran a four-phase structural audit with no defects requiring iteration; documentation step is registering completion. The evaluator's cosmetic finding (internal prompt inconsistency, not a content defect) does not require a generator change — the relative path in the README is correct and navigable.

**Routing protocol quality** — The four-case disambiguation block covers the ambiguity surface Claude encounters in practice. The operation-only case (line 34 of frameworks/README.md) is the most critical for Phase 8 validation; the evaluator's cold-read traversal confirms that prompt will trigger the clarifying-question template without hesitation or guessing.

**Preservation discipline confirmed** — The sweep-table audit (Phase C) and independent re-reads (Phase D) confirm all three path rewrites landed correctly (`context/praxis/config/commands.json`, `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`), project-specific content (rg alias note, tool guidance) was preserved verbatim, and no stale `.claude/` references remain except the exempt harness-content lines. The opening paragraph's three-way distinction (frameworks / .claude / context) is clear enough that future readers will confidently navigate the new structure.

## No Deviations

The generator reported `Deviations: None` in its handoff. The task followed the `standard.md` template path throughout. No substantive deviation from planned approach occurred.

## Task Status Transition

Previous status: `pending` → New status: `passed` (no failure count increment; first attempt, success on first try).

## Next Task

With far-7-1 now passed and current_phase advanced to 7, the next task is `far-7-review` (Phase 7 review — CLAUDE.md and frameworks/README.md).

## Progress Session Metadata

- **Session number**: 15
- **Task ID**: far-7-1
- **Task title**: Author frameworks/README.md and rewrite .claude/CLAUDE.md as thin delegating pointer
- **Phase**: 7
- **Type**: standard (no deviations, no retries)
- **Lessons applied**: acceptance-criteria
