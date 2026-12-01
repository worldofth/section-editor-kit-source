# Session 002: fr-1-2 — Registration + host dispatch skill

**Task ID:** fr-1-2  
**Status:** passed  
**Completion Date:** 2026-08-05

## Summary

Task fr-1-2 registered the `frontend` framework into the project's host infrastructure by wiring the framework into two surfaces that make it dispatchable via `/frontend <route>`: the framework registry (`.frameworks/README.md`) and the host dispatch skill (`.claude/skills/frontend/SKILL.md`). The framework now registers as the fifth sibling framework alongside praxis, discovery, brand, and marketing.

## What Was Delivered

**Registry Entry.** The generator appended a `### frontend` section to `.frameworks/README.md` immediately after the existing `### marketing` entry and before the `## Framework and Context Convention` section. The new entry follows the exact shape of the four existing sibling entries: a level-3 heading, a `Routes index:` line linking to `frontend/routes.md`, and one flowing-prose paragraph describing the framework's purpose and scope. The paragraph was drafted from the spec's own Problem Statement and Architecture Overview language—describing the framework as design-only, human-in-the-loop, rendering raw Tailwind HTML in an isolated playground without authoring Blade templates, SEK YAML configuration, or interactivity implementation. The closing sentence mirrors the established pattern in sibling entries, naming the framework's four workshop stages (bootstrap, planning, design, support) as actually grouped in the live `.frameworks/frontend/routes.md` catalogue.

**Dispatch Skill.** The generator created `.claude/skills/frontend/SKILL.md`, a new dispatch-skill file that mirrors `.claude/skills/brand/SKILL.md` verbatim in structure and behaviour. The skill carries three sections (Dispatch, Empty Arg, Unknown Route), the same numbered steps, and the same three "Do not…" directives under Dispatch, with every occurrence of `brand` mechanically swapped to `frontend` (paths like `.frameworks/frontend/routes/<arg1>/SKILL.md`, `.frameworks/frontend/routes.md`, and `.frameworks/frontend/routes/`). The frontmatter `description` field states the three dispatch behaviours verbatim to brand's phrasing, swapped to frontend's name and paths. Independent verification confirmed byte-for-byte structural parity: a mechanical `brand`→`frontend` / `Brand`→`Frontend` substitution on brand's SKILL.md diff'd clean against the actual new file.

## Scope Boundaries

No deviations. The task was scoped to the registry append and the dispatch-skill creation. The evaluator confirmed no route SKILL files were authored under `.frameworks/frontend/routes/`, no edits were made to `.frameworks/frontend/routes.md` (authored by fr-1-1, already landed), and no other `.frameworks/README.md` entries were touched. The skeleton tree and route catalogue remain owned by their respective tasks; this task owns only the host-level registration surfaces.

## Files Changed

- `.frameworks/README.md` — appended one `### frontend` registry entry (heading, `Routes index:` line, one paragraph) after `### marketing` and before the convention section. No other entries or the convention block were touched.
- `.claude/skills/frontend/` — new directory containing `SKILL.md` (frontmatter + three sections, deterministic dispatcher for the frontend framework routes).

## Implementation Audit

**Predecessor-Artefact Existence Check.** The generator confirmed `.frameworks/frontend/routes.md` exists (5.6K, authored by fr-1-1) before drafting the registry's `Routes index:` link. The file was read to verify its actual stage groupings (Bootstrap, Planning, Design, Support; five routes: init, sitemap, wireframe, design, library) before naming those four stages in the registry's closing sentence. No dangling link, no path reconciliation needed.

**Dispatch Skill Parity.** Verified via mechanical substitution: applying `brand`→`frontend` and `Brand`→`Frontend` to `.claude/skills/brand/SKILL.md` yields an identical result to the new `.claude/skills/frontend/SKILL.md` (diff returned exit 0, no output, byte-identical after intentional swap).

**Registry Entry Parity.** Confirmed the new entry matches the shape of sibling entries: heading, `Routes index:` link, flowing prose closing on the established "Read `<name>/routes.md` when the user has signalled…" pattern.

## Evaluator Findings

The evaluator ran mechanical checks (structural verification, scope containment, pattern parity) and returned **verdict: pass** with no Critical or High findings.

**One Low finding (non-blocking):** The registry entry's closing sentence omits the numeric route count that sibling entries include. Brand's entry states "the **eight routes** brand surfaces"; marketing states "the **eleven routes** marketing surfaces." The new frontend entry reads "the routes frontend surfaces, grouped by workshop stage…" — the count ("five") is missing. This is optional polish and does not block the pass; the entry is factually correct (five routes confirmed in the live `routes.md`) and the omission is only a minor divergence from the sibling-entry sentence pattern.

## Lessons Applied

### deterministic-dispatch-vs-dynamic-execution (weight 3)

The dispatch skill at `.claude/skills/frontend/SKILL.md` exemplifies the deterministic dispatcher pattern. It resolves `.frameworks/frontend/routes/<arg1>/SKILL.md` from the slash argument and relays remaining arguments verbatim without parsing, validating, or interpreting them—the contract states "per-route argument shapes are the route file's contract." The three "Do not…" directives carried verbatim from brand's dispatcher reinforce the deterministic layer boundary: do not preload additional context; do not summarise the route file; do not insert clarifying questions between dispatch and route execution. The Empty Arg behaviour (present the catalogue, ask which route, "do not guess based on recent context or session history") and Unknown Route behaviour (fail fast, present the catalogue, "do not autocomplete to the closest match," "do not silently fall back to any other route") are framed as deterministic name-resolution and argument-parsing concerns, not inference. The skill never describes itself as doing substantive route work; the dynamic execution boundary stays entirely inside the resolved route file.

### agent-git-discipline (weight 3)

No `git add`, `git commit`, or any state-changing git command was run. Only read-only operations (`git status --porcelain`, `git diff`) were used to confirm the diff footprint and scope before and after the edits. This preserves the audit trail and allows the orchestrator to own the commit step.

## Assumption Validation Log Audit

Read the spec's Assumption Validation Log (rows A1–A7, lines 100–108 of `spec.md`). All rows pertain to feature-design assumptions to be resolved during implementation phases (route decomposition, content stage, navigation design, visual-diff approach, template shapes, Blade port hypothesis, interactivity flagging). This task performs host-level registration only; it touches no implementation code or design-artefact choices. None of the seven assumptions are resolved or challenged by this task's evidence. All rows remain at `Pending` status by design — they are instruments for later phases, particularly Phase 2 (playground reality-test) and Phase 7 (pin-schema parity audit). No A-row updates are warranted.

## Next Phase

This task completes Phase 1's skeleton-and-registration work. The next pending task is fr-1-3 (references/context-consumption.md + design-artefact templates), which has no unmet dependencies.

---

**No other tasks remain in Phase 1 to be re-queued.**
